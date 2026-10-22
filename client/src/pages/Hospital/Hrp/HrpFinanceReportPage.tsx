import { useState } from 'react';
import { PieChart, TrendingUp, TrendingDown, DollarSign, Download, FileText, BarChart3, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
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

const MONTHLY_DATA = [
  { month: '2024-01', revenue: 1890000, expense: 1280000, profit: 610000, margin: '32.3%' },
  { month: '2023-12', revenue: 2050000, expense: 1320000, profit: 730000, margin: '35.6%' },
  { month: '2023-11', revenue: 1820000, expense: 1180000, profit: 640000, margin: '35.2%' },
  { month: '2023-10', revenue: 2150000, expense: 1420000, profit: 730000, margin: '34.0%' },
  { month: '2023-09', revenue: 1950000, expense: 1290000, profit: 660000, margin: '33.8%' },
  { month: '2023-08', revenue: 1780000, expense: 1150000, profit: 630000, margin: '35.4%' },
];

const QUARTERLY_DATA = [
  { quarter: 'Q1 2023', revenue: 5200000, expense: 3450000, profit: 1750000, margin: '33.7%' },
  { quarter: 'Q2 2023', revenue: 5800000, expense: 3780000, profit: 2020000, margin: '34.8%' },
  { quarter: 'Q3 2023', revenue: 5680000, expense: 3860000, profit: 1820000, margin: '32.0%' },
  { quarter: 'Q4 2023', revenue: 6000000, expense: 3950000, profit: 2050000, margin: '34.2%' },
];

const DEPT_REVENUE = [
  { dept: '心血管内科', revenue: 485000, expense: 298000, profit: 187000, ratio: '25.7%' },
  { dept: '外科', revenue: 420000, expense: 265000, profit: 155000, ratio: '22.2%' },
  { dept: 'ICU', revenue: 156000, expense: 185000, profit: -29000, ratio: '8.3%' },
  { dept: '儿科', revenue: 198000, expense: 156000, profit: 42000, ratio: '10.5%' },
  { dept: '妇产科', revenue: 245000, expense: 175000, profit: 70000, ratio: '13.0%' },
  { dept: '精神科', revenue: 178000, expense: 135000, profit: 43000, ratio: '9.4%' },
  { dept: '急诊/检验科', revenue: 210000, expense: 168000, profit: 42000, ratio: '11.1%' },
];

export default function HrpFinanceReportPage() {
  const [period, setPeriod] = useState('month');
  const [view, setView] = useState('revenue');

  const handleExport = () => toast.success('财务报表已导出');
  const handlePrint = () => toast.success('报表已发送打印');
  const handleDownload = () => toast.success('财务数据已下载');

  const data = period === 'month' ? MONTHLY_DATA : QUARTERLY_DATA;
  const totalRevenue = data.reduce((s, r) => s + r.revenue, 0);
  const totalExpense = data.reduce((s, r) => s + r.expense, 0);
  const totalProfit = data.reduce((s, r) => s + r.profit, 0);

  // 图表柱高最大值
  const maxValue = Math.max(...data.map((d) => Math.max(d.revenue, d.expense)));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <PieChart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">财务报表</h1>
            <p className="text-sm text-slate-500">收入支出对比与趋势分析</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            打印报表
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-1" /> 下载
          </Button>
          <Button size="sm" onClick={handleExport}>
            <FileText className="w-4 h-4 mr-1" /> 导出报表
          </Button>
        </div>
      </div>

      {/* 总览卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              总收入
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              ¥{(totalRevenue / 10000).toFixed(0)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {period === 'month' ? '近6月' : '全年季度'}
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-rose-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingDown className="w-4 h-4 text-rose-500" />
              总支出
            </div>
            <div className="text-2xl font-bold text-rose-600 mt-1">
              ¥{(totalExpense / 10000).toFixed(0)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {period === 'month' ? '近6月' : '全年季度'}
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <DollarSign className="w-4 h-4 text-blue-500" />
              利润
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              ¥{(totalProfit / 10000).toFixed(0)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">累计</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-amber-500" />
              利润率
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              {totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0}%
            </div>
            <div className="text-xs text-slate-400 mt-1">平均</div>
          </CardContent>
        </Card>
      </div>

      {/* 趋势对比图 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-500" />
            收入支出趋势对比
          </CardTitle>
          <div className="flex gap-2 items-center">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-28 h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">按月</SelectItem>
                <SelectItem value="quarter">按季度</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {/* 图例 */}
          <div className="flex gap-4 mb-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-emerald-500" />
              <span className="text-slate-600">收入</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-rose-500" />
              <span className="text-slate-600">支出</span>
            </div>
          </div>
          <div className="space-y-3">
            {data.map((d, idx) => {
              const label = period === 'month' ? d.month : (d as any).quarter;
              const revPct = (d.revenue / maxValue) * 100;
              const expPct = (d.expense / maxValue) * 100;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>{label}</span>
                    <span>利润率 {d.margin}</span>
                  </div>
                  <div className="flex gap-2 items-center h-6">
                    <div className="flex-1 flex gap-0.5 flex-col justify-center">
                      <div
                        className="bg-emerald-500 h-2.5 rounded-full flex items-center justify-end pr-1"
                        style={{ width: `${revPct}%` }}
                      >
                        <span className="text-[10px] text-white font-medium">
                          ¥{(d.revenue / 10000).toFixed(0)}万
                        </span>
                      </div>
                      <div
                        className="bg-rose-500 h-2.5 rounded-full flex items-center justify-end pr-1"
                        style={{ width: `${expPct}%` }}
                      >
                        <span className="text-[10px] text-white font-medium">
                          ¥{(d.expense / 10000).toFixed(0)}万
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 科室收入排行 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <PieChart className="w-4 h-4 text-indigo-500" />
            科室收益分析
          </CardTitle>
          <Select value={view} onValueChange={setView}>
            <SelectTrigger className="w-28 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="revenue">按收入</SelectItem>
              <SelectItem value="profit">按利润</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>科室</TableHead>
                  <TableHead className="text-right">收入</TableHead>
                  <TableHead className="text-right">支出</TableHead>
                  <TableHead className="text-right">利润</TableHead>
                  <TableHead className="text-center">收入占比</TableHead>
                  <TableHead>利润构成</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DEPT_REVENUE.map((d) => {
                  const totalRev = DEPT_REVENUE.reduce((s, r) => s + r.revenue, 0);
                  const pct = (d.revenue / totalRev) * 100;
                  const profitPct = d.revenue > 0 ? (d.profit / d.revenue) * 100 : 0;
                  return (
                    <TableRow key={d.dept} className="hover:bg-slate-50">
                      <TableCell className="text-sm font-medium text-slate-800">{d.dept}</TableCell>
                      <TableCell className="text-right text-sm text-emerald-600">
                        ¥{(d.revenue / 10000).toFixed(1)}万
                      </TableCell>
                      <TableCell className="text-right text-sm text-rose-600">
                        ¥{(d.expense / 10000).toFixed(1)}万
                      </TableCell>
                      <TableCell className={`text-right text-sm font-medium ${d.profit >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                        {d.profit >= 0 ? '+' : ''}¥{(d.profit / 10000).toFixed(1)}万
                      </TableCell>
                      <TableCell className="text-center text-sm text-slate-600">{d.ratio}</TableCell>
                      <TableCell className="w-40">
                        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${d.profit >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}
                            style={{ width: `${Math.max(5, Math.min(100, profitPct))}%` }}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
