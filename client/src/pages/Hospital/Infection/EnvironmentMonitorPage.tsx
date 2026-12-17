import { useMemo, useState } from 'react';
import { Leaf, Search, CheckCircle, XCircle, FileText, Download, AlertTriangle, ClipboardList, Plus, X } from 'lucide-react';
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

interface MonitorRecord {
  id: string;
  date: string;
  location: string;
  item: string;
  result: string;
  standard: string;
  status: 'pass' | 'fail' | 'pending';
  operator: string;
  method: string;
}

const STORAGE_KEY = 'infection_env_records';

function loadRecords(): MonitorRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MonitorRecord[]) : [];
  } catch {
    return [];
  }
}

const emptyForm: Omit<MonitorRecord, 'id'> = {
  date: new Date().toISOString().slice(0, 10),
  location: '',
  item: '',
  result: '',
  standard: '',
  status: 'pass',
  operator: '',
  method: '沉降菌法',
};

function downloadText(filename: string, content: string, type = 'text/plain;charset=utf-8') {
  const blob = new Blob(['\ufeff' + content], { type });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function EnvironmentMonitorPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState('month');
  const [records, setRecords] = useState<MonitorRecord[]>(() => loadRecords());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<Omit<MonitorRecord, 'id'>>(emptyForm);

  const saveRecords = (next: MonitorRecord[]) => {
    setRecords(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const filtered = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    if (dateRange === 'today') start.setHours(0, 0, 0, 0);
    else if (dateRange === 'week') start.setDate(now.getDate() - 7);
    else if (dateRange === 'month') start.setMonth(now.getMonth() - 1);
    else start.setMonth(now.getMonth() - 3);
    const startText = start.toISOString().slice(0, 10);
    return records.filter((r) => {
      const matchKw = r.location.includes(search) || r.item.includes(search) || r.operator.includes(search);
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchDate = !r.date || r.date >= startText;
      return matchKw && matchStatus && matchDate;
    });
  }, [records, search, statusFilter, dateRange]);

  const passCount = records.filter((r) => r.status === 'pass').length;
  const failCount = records.filter((r) => r.status === 'fail').length;
  const passRate = records.length > 0 ? ((passCount / records.length) * 100).toFixed(1) : '0';

  const handleView = (r: MonitorRecord) =>
    toast.info(`${r.date} ${r.location}｜${r.item}：${r.result}（标准 ${r.standard}，${r.method}，${r.operator}）`);
  const handleExport = () => {
    if (filtered.length === 0) {
      toast.info('暂无可导出的环境监测记录');
      return;
    }
    const lines = ['监测日期,监测地点,监测项目,监测结果,判定标准,检测方法,监测人员,结果判定'];
    filtered.forEach((r) =>
      lines.push([r.date, r.location, r.item, r.result, r.standard, r.method, r.operator, r.status === 'pass' ? '合格' : r.status === 'fail' ? '不合格' : '待复核'].join(',')),
    );
    downloadText(`环境卫生学监测_${new Date().toISOString().slice(0, 10)}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
    toast.success('环境监测数据已导出');
  };
  const handleReport = () => {
    if (records.length === 0) {
      toast.info('暂无监测记录，无法生成报告');
      return;
    }
    const text = [
      '奶龙国奶蛙市第一人民医院 环境卫生学监测报告',
      `监测总数 ${records.length} 项，合格 ${passCount} 项，不合格 ${failCount} 项，合格率 ${passRate}%。`,
      '',
      ...records.map((r) => `${r.date}｜${r.location}｜${r.item}｜${r.result}｜${r.status === 'pass' ? '合格' : r.status === 'fail' ? '不合格' : '待复核'}｜${r.operator}`),
    ].join('\n');
    downloadText(`环境卫生学监测报告_${new Date().toISOString().slice(0, 10)}.txt`, text);
    toast.success('监测报告已生成');
  };
  const handleRectify = () => {
    const fails = records.filter((r) => r.status === 'fail');
    if (fails.length === 0) {
      toast.info('当前无不合格记录');
      return;
    }
    const lines = ['监测日期,监测地点,监测项目,监测结果,判定标准,监测人员'];
    fails.forEach((r) => lines.push([r.date, r.location, r.item, r.result, r.standard, r.operator].join(',')));
    downloadText(`不合格整改清单_${new Date().toISOString().slice(0, 10)}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
    toast.success(`已导出 ${fails.length} 项不合格整改清单`);
  };

  const handleSubmit = () => {
    if (!form.location.trim() || !form.item.trim() || !form.result.trim()) {
      toast.error('请填写监测地点、监测项目和监测结果');
      return;
    }
    const next = [{ ...form, id: `ENV${Date.now()}` }, ...records];
    saveRecords(next);
    setDialogOpen(false);
    setForm({ ...emptyForm });
    toast.success('环境监测记录已保存');
  };

  const getStatusBadge = (status: string) => {
    if (status === 'pass') return <Badge className="text-xs bg-emerald-100 text-emerald-700">合格</Badge>;
    if (status === 'fail') return <Badge className="text-xs bg-red-100 text-red-700">不合格</Badge>;
    return <Badge className="text-xs bg-amber-100 text-amber-700">待复核</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-green-600 flex items-center justify-center">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">环境卫生学监测</h1>
            <p className="text-sm text-slate-500">医院环境卫生监测记录</p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleReport}>
            <FileText className="w-4 h-4 mr-1" /> 监测报告
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button variant="outline" size="sm" onClick={handleRectify} disabled={failCount === 0}>
            <AlertTriangle className="w-4 h-4 mr-1" /> 不合格清单
          </Button>
          <Button size="sm" onClick={() => { setForm({ ...emptyForm, date: new Date().toISOString().slice(0, 10) }); setDialogOpen(true); }}>
            <Plus className="w-4 h-4 mr-1" /> 新增监测
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500"><ClipboardList className="w-4 h-4 text-blue-500" />监测总数</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{records.length}</div>
            <div className="text-xs text-slate-400 mt-1">项次</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500"><CheckCircle className="w-4 h-4 text-emerald-500" />合格数</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{passCount}</div>
            <div className="text-xs text-slate-400 mt-1">项次</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500"><XCircle className="w-4 h-4 text-red-500" />不合格</div>
            <div className="text-2xl font-bold text-red-600 mt-1">{failCount}</div>
            <div className="text-xs text-slate-400 mt-1">项次</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500"><CheckCircle className="w-4 h-4 text-amber-500" />合格率</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{passRate}%</div>
            <div className="text-xs text-slate-400 mt-1">综合合格率</div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索监测地点/项目" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="today">今日</SelectItem>
              <SelectItem value="week">本周</SelectItem>
              <SelectItem value="month">本月</SelectItem>
              <SelectItem value="quarter">本季度</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="结果" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部结果</SelectItem>
              <SelectItem value="pass">合格</SelectItem>
              <SelectItem value="fail">不合格</SelectItem>
              <SelectItem value="pending">待复核</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            监测记录
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>监测日期</TableHead>
                <TableHead>监测地点</TableHead>
                <TableHead>监测项目</TableHead>
                <TableHead>监测结果</TableHead>
                <TableHead>判定标准</TableHead>
                <TableHead>检测方法</TableHead>
                <TableHead>监测人员</TableHead>
                <TableHead>结果判定</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-10 text-center text-sm text-slate-400">
                    暂无环境监测记录，点击右上角“新增监测”录入
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r.id} className={`hover:bg-slate-50 ${r.status === 'fail' ? 'bg-red-50/30' : ''}`}>
                    <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                    <TableCell className="text-sm text-slate-700">{r.location}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{r.item}</TableCell>
                    <TableCell className={`text-sm font-medium ${r.status === 'fail' ? 'text-red-600' : 'text-emerald-600'}`}>{r.result}</TableCell>
                    <TableCell className="text-sm text-slate-500">{r.standard}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.method}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.operator}</TableCell>
                    <TableCell>{getStatusBadge(r.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => handleView(r)}>详情</Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDialogOpen(false)}>
          <div className="w-full max-w-xl rounded-lg bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h3 className="text-base font-semibold text-slate-800">新增环境监测记录</h3>
              <button className="text-slate-400 hover:text-slate-600" onClick={() => setDialogOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4">
              <label className="text-sm text-slate-600">监测日期
                <Input type="date" className="mt-1 h-9 text-sm" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </label>
              <label className="text-sm text-slate-600">监测地点
                <Input className="mt-1 h-9 text-sm" placeholder="如 手术室/ICU/供应室" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </label>
              <label className="text-sm text-slate-600">监测项目
                <Input className="mt-1 h-9 text-sm" placeholder="如 空气/物表/手卫生" value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} />
              </label>
              <label className="text-sm text-slate-600">监测结果
                <Input className="mt-1 h-9 text-sm" placeholder="如 菌落数 2cfu/皿" value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })} />
              </label>
              <label className="text-sm text-slate-600">判定标准
                <Input className="mt-1 h-9 text-sm" placeholder="如 ≤4cfu/皿" value={form.standard} onChange={(e) => setForm({ ...form, standard: e.target.value })} />
              </label>
              <label className="text-sm text-slate-600">检测方法
                <Input className="mt-1 h-9 text-sm" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} />
              </label>
              <label className="text-sm text-slate-600">监测人员
                <Input className="mt-1 h-9 text-sm" value={form.operator} onChange={(e) => setForm({ ...form, operator: e.target.value })} />
              </label>
              <label className="text-sm text-slate-600">结果判定
                <select className="mt-1 h-9 w-full rounded-md border border-slate-300 px-2 text-sm" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as MonitorRecord['status'] })}>
                  <option value="pass">合格</option>
                  <option value="fail">不合格</option>
                  <option value="pending">待复核</option>
                </select>
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-4 py-3">
              <Button variant="outline" size="sm" onClick={() => setDialogOpen(false)}>取消</Button>
              <Button size="sm" onClick={handleSubmit}>保存记录</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
