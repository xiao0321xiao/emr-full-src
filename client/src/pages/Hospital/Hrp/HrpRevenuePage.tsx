import { useEffect, useState } from 'react';
import { TrendingUp, Search, Download, FileText, DollarSign, Calendar, Building2 } from 'lucide-react';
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
import { getStatisticsOverview } from '@client/src/api/his';
import type { HisStatisticsOverview } from '@shared/api.interface';

interface RevenueRow {
  id: string;
  dept: string;
  amount: number;
  ratio: string;
  date: string;
}

export default function HrpRevenuePage() {
  const [search, setSearch] = useState('');
  const [records, setRecords] = useState<RevenueRow[]>([]);
  const [overview, setOverview] = useState<HisStatisticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getStatisticsOverview()
      .then((data) => {
        if (cancelled) return;
        setOverview(data);
        const today = new Date().toLocaleDateString('zh-CN');
        const total = data.deptRevenueRanking.reduce((s, d) => s + d.revenue, 0);
        setRecords(
          data.deptRevenueRanking.map((d) => ({
            id: d.deptName,
            dept: d.deptName,
            amount: d.revenue,
            ratio: total > 0 ? `${((d.revenue / total) * 100).toFixed(1)}%` : '0%',
            date: today,
          })),
        );
      })
      .catch(() => {
        if (!cancelled) toast.error('收入数据加载失败，请稍后重试');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = records.filter(
    (r) => r.dept.includes(search) || r.id.includes(search),
  );

  const totalRevenue = overview?.todayRevenue ?? records.reduce((s, r) => s + r.amount, 0);
  const top = records.length > 0 ? records.reduce((a, b) => (a.amount >= b.amount ? a : b)) : null;
  const percent = (v: number) => (totalRevenue > 0 ? `${((v / totalRevenue) * 100).toFixed(1)}%` : '0%');

  const handleView = (r: RevenueRow) =>
    toast.info(`${r.dept}：今日收入 ¥${r.amount.toLocaleString()}，占今日总收入 ${r.ratio}`);
  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error('当前没有收入数据可导出');
      return;
    }
    const header = ['科室', '今日收入', '占比', '统计日期'];
    const rows = filtered.map((r) => [r.dept, String(r.amount), r.ratio, r.date]);
    const content = [header, ...rows].map((cols) => cols.join(',')).join('\n');
    const blob = new Blob([`\ufeff${content}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `科室收入_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${filtered.length} 条科室收入`);
  };
  const handleReport = () => {
    if (records.length === 0) {
      toast.info('今日暂无收入记录');
      return;
    }
    toast.success(`今日总收入 ¥${totalRevenue.toLocaleString()}，共 ${records.length} 个科室产生收入`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">收入管理</h1>
            <p className="text-sm text-slate-500">按科室统计今日收入（实时接口数据）</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReport}>
            <FileText className="w-4 h-4 mr-1" /> 收入报表
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <DollarSign className="w-4 h-4 text-emerald-500" />
              今日总收入
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              ¥{(totalRevenue / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">数据来源：统计概览接口</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Building2 className="w-4 h-4 text-blue-500" />
              产生收入科室
            </div>
            <div className="text-xl font-bold text-blue-600 mt-1">{records.length} 个</div>
            <div className="text-xs text-slate-400 mt-1">按科室排行统计</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingUp className="w-4 h-4 text-amber-500" />
              收入最高科室
            </div>
            <div className="text-lg font-bold text-amber-600 mt-1 truncate">
              {top ? top.dept : '暂无'}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {top ? `¥${top.amount.toLocaleString()}（${percent(top.amount)}）` : '今日暂无收入记录'}
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Calendar className="w-4 h-4 text-purple-500" />
              统计日期
            </div>
            <div className="text-xl font-bold text-purple-600 mt-1">
              {new Date().toLocaleDateString('zh-CN')}
            </div>
            <div className="text-xs text-slate-400 mt-1">今日实时数据</div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索科室"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Badge variant="secondary" className="text-xs">今日实时数据</Badge>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            科室收入明细
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>科室</TableHead>
                <TableHead className="text-right">今日收入</TableHead>
                <TableHead className="text-center">占今日总收入</TableHead>
                <TableHead>统计日期</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!loading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-sm text-slate-400 py-8">
                    {records.length === 0 ? '今日暂无科室收入记录' : '没有匹配的科室'}
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="text-sm text-slate-700">{r.dept}</TableCell>
                  <TableCell className="text-right text-sm font-medium text-emerald-600">
                    ¥{r.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center text-sm text-slate-600">{r.ratio}</TableCell>
                  <TableCell className="text-sm text-slate-500">{r.date}</TableCell>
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
    </div>
  );
}
