import { useEffect, useState } from 'react';
import { TrendingDown, Search, Download, FileText, DollarSign, BarChart3, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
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

interface ExpenseRecord {
  id: string;
  category: string;
  dept: string;
  amount: number;
  date: string;
  note: string;
}

const EXPENSE_CATEGORIES = ['药品采购', '人员薪酬', '医用耗材', '设备维修', '水电能耗', '办公费用', '消毒供应', '培训费用', '保洁服务'];

function loadExpenses(): ExpenseRecord[] {
  try {
    const raw = localStorage.getItem('hrp_expense_records');
    return raw ? (JSON.parse(raw) as ExpenseRecord[]) : [];
  } catch {
    return [];
  }
}

export default function HrpExpensePage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateRange, setDateRange] = useState('month');
  const [records, setRecords] = useState<ExpenseRecord[]>(() => loadExpenses());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    category: '药品采购',
    dept: '',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    note: '',
  });

  useEffect(() => {
    localStorage.setItem('hrp_expense_records', JSON.stringify(records));
  }, [records]);

  const inRange = (dateStr: string) => {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return true;
    const now = new Date();
    const start = new Date(now);
    if (dateRange === 'today') {
      start.setHours(0, 0, 0, 0);
    } else if (dateRange === 'week') {
      start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
      start.setHours(0, 0, 0, 0);
    } else if (dateRange === 'month') {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
    } else if (dateRange === 'quarter') {
      start.setMonth(Math.floor(now.getMonth() / 3) * 3, 1);
      start.setHours(0, 0, 0, 0);
    } else if (dateRange === 'year') {
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
    }
    return d >= start;
  };

  const filtered = records.filter((r) => {
    const matchKw = r.category.includes(search) || r.dept.includes(search) || r.note.includes(search);
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    return matchKw && matchCategory && inRange(r.date);
  });

  const categories = Array.from(new Set(records.map((r) => r.category)));
  const totalExpense = records.reduce((s, r) => s + r.amount, 0);
  const drugExpense = records.filter((r) => r.category === '药品采购').reduce((s, r) => s + r.amount, 0);
  const materialExpense = records.filter((r) => r.category === '医用耗材').reduce((s, r) => s + r.amount, 0);
  const personnelExpense = records.filter((r) => r.category === '人员薪酬').reduce((s, r) => s + r.amount, 0);
  const percent = (v: number) => (totalExpense > 0 ? `${((v / totalExpense) * 100).toFixed(1)}%` : '0%');

  const handleView = (r: ExpenseRecord) =>
    toast.info(`${r.category} / ${r.dept}：¥${r.amount.toLocaleString()}，${r.date}${r.note ? `，备注：${r.note}` : ''}`);
  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error('当前没有支出数据可导出');
      return;
    }
    const header = ['支出类别', '支出部门', '支出金额', '支出日期', '备注'];
    const rows = filtered.map((r) => [r.category, r.dept, String(r.amount), r.date, r.note]);
    const content = [header, ...rows]
      .map((cols) => cols.map((c) => `"${c.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([`\ufeff${content}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `支出明细_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${filtered.length} 条支出记录`);
  };
  const handleReport = () => {
    if (records.length === 0) {
      toast.info('暂无支出记录');
      return;
    }
    toast.success(`共 ${records.length} 条支出记录，合计 ¥${totalExpense.toLocaleString()}`);
  };
  const handleSubmit = () => {
    const amount = Number(form.amount);
    if (!form.dept.trim()) {
      toast.error('请填写支出部门');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error('请填写正确的支出金额');
      return;
    }
    const record: ExpenseRecord = {
      id: `${Date.now()}`,
      category: form.category,
      dept: form.dept.trim(),
      amount,
      date: form.date,
      note: form.note.trim(),
    };
    setRecords((prev) => [record, ...prev]);
    setDialogOpen(false);
    setForm({ category: '药品采购', dept: '', amount: '', date: new Date().toISOString().slice(0, 10), note: '' });
    toast.success('已登记支出记录');
  };

  const getCategoryBadge = (category: string) => {
    const map: Record<string, string> = {
      '药品采购': 'bg-amber-100 text-amber-700',
      '人员薪酬': 'bg-blue-100 text-blue-700',
      '医用耗材': 'bg-red-100 text-red-700',
      '设备维修': 'bg-orange-100 text-orange-700',
      '水电能耗': 'bg-cyan-100 text-cyan-700',
      '办公费用': 'bg-slate-100 text-slate-700',
      '消毒供应': 'bg-purple-100 text-purple-700',
      '培训费用': 'bg-pink-100 text-pink-700',
      '保洁服务': 'bg-emerald-100 text-emerald-700',
    };
    return <Badge className={`text-xs ${map[category] || 'bg-slate-100'}`}>{category}</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center">
            <TrendingDown className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">支出管理</h1>
            <p className="text-sm text-slate-500">医院支出统计与分析</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReport}>
            <FileText className="w-4 h-4 mr-1" /> 支出报表
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-1" /> 新增支出
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-rose-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <DollarSign className="w-4 h-4 text-rose-500" />
              总支出
            </div>
            <div className="text-2xl font-bold text-rose-600 mt-1">
              ¥{(totalExpense / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {records.length} 条支出记录
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-amber-500" />
              药品支出
            </div>
            <div className="text-xl font-bold text-amber-600 mt-1">
              ¥{(drugExpense / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              占比 {percent(drugExpense)}
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-blue-500" />
              人员支出
            </div>
            <div className="text-xl font-bold text-blue-600 mt-1">
              ¥{(personnelExpense / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              占比 {percent(personnelExpense)}
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-red-500" />
              耗材支出
            </div>
            <div className="text-xl font-bold text-red-600 mt-1">
              ¥{(materialExpense / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              占比 {percent(materialExpense)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索类别/部门/备注"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="today">今日</SelectItem>
              <SelectItem value="week">本周</SelectItem>
              <SelectItem value="month">本月</SelectItem>
              <SelectItem value="quarter">本季度</SelectItem>
              <SelectItem value="year">本年</SelectItem>
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="类别" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类别</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 支出明细列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            支出明细
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>支出类别</TableHead>
                <TableHead>支出部门</TableHead>
                <TableHead className="text-right">支出金额</TableHead>
                <TableHead className="text-center">占比</TableHead>
                <TableHead>支出日期</TableHead>
                <TableHead>备注</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-sm text-slate-400 py-8">
                    暂无支出记录，可点击「新增支出」登记
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell>{getCategoryBadge(r.category)}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.dept}</TableCell>
                  <TableCell className="text-right text-sm font-medium text-rose-600">
                    ¥{r.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center text-sm text-slate-600">{percent(r.amount)}</TableCell>
                  <TableCell className="text-sm text-slate-500">{r.date}</TableCell>
                  <TableCell className="text-sm text-slate-600 max-w-[200px] truncate">{r.note}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => handleView(r)}
                    >
                      详情
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增支出</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="space-y-1">
              <div className="text-slate-500">支出类别</div>
              <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">支出部门</div>
              <Input
                value={form.dept}
                onChange={(e) => setForm((f) => ({ ...f, dept: e.target.value }))}
                placeholder="如：药剂科"
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">支出金额（元）</div>
              <Input
                type="number"
                min={0}
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                placeholder="请输入金额"
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">支出日期</div>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-1">
              <div className="text-slate-500">备注</div>
              <Input
                value={form.note}
                onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                placeholder="选填"
                className="h-9 text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button size="sm" onClick={handleSubmit}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
