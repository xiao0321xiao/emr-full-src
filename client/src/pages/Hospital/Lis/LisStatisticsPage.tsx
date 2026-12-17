import { useState, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  PieChart,
  Calendar,
  Activity,
  FileCheck,
  Clock,
  Download,
  LineChart,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

interface DeptStat {
  dept: string;
  total: number;
  completed: number;
  pending: number;
  rate: number;
  yoy: number;
}

interface MonthlyTrendItem {
  month: string;
  samples: number;
  reports: number;
}

// 按统计周期生成不同的科室统计数据（模拟）
function generateDeptStats(period: string): DeptStat[] {
  // 初始为空，保持干净空库
  if (period === '本月') return [];
  if (period === '本季度') return [];
  if (period === '本年') return [];
  return [];
}

// 按统计周期生成月度趋势数据
function generateMonthlyTrend(period: string): MonthlyTrendItem[] {
  if (period === '本月') return [];
  if (period === '本季度') return [];
  if (period === '本年') return [];
  return [];
}

function exportStatsToCsv(deptStats: DeptStat[], monthlyTrend: MonthlyTrendItem[], filename: string) {
  const lines: string[] = [];
  lines.push('各专业组工作量统计');
  lines.push('专业组,总标本数,已完成,待处理,完成率%,同比%');
  deptStats.forEach((d) => {
    lines.push(`${d.dept},${d.total},${d.completed},${d.pending},${d.rate},${d.yoy}`);
  });
  lines.push('');
  lines.push('月度趋势');
  lines.push('月份,标本数,已出报告,完成率%,环比%');
  monthlyTrend.forEach((m, idx) => {
    const rate = m.samples > 0 ? ((m.reports / m.samples) * 100).toFixed(1) : '0';
    const prev = idx > 0 ? monthlyTrend[idx - 1].samples : m.samples;
    const growth = prev > 0 ? (((m.samples - prev) / prev) * 100).toFixed(1) : '0';
    lines.push(`${m.month},${m.samples},${m.reports},${rate},${growth}`);
  });

  const csvContent = lines.join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast.success('报表导出成功');
}

export default function LisStatisticsPage() {
  const [period, setPeriod] = useState('本月');
  const [chartType, setChartType] = useState('科室统计');

  const deptStats = useMemo(() => generateDeptStats(period), [period]);
  const monthlyTrend = useMemo(() => generateMonthlyTrend(period), [period]);

  const totalSamples = deptStats.reduce((s, d) => s + d.total, 0);
  const totalCompleted = deptStats.reduce((s, d) => s + d.completed, 0);
  const avgRate = totalSamples > 0 ? ((totalCompleted / totalSamples) * 100).toFixed(1) : '0.0';
  const maxTotal = deptStats.length > 0 ? Math.max(...deptStats.map((d) => d.total)) : 1;

  const handleExport = () => {
    exportStatsToCsv(deptStats, monthlyTrend, `检验统计报表_${period}_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">检验统计分析</h1>
          <p className="text-sm text-slate-500">科室工作量 · 报告时效 · 趋势分析</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="h-9 w-32 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="本月">本月</SelectItem>
              <SelectItem value="本季度">本季度</SelectItem>
              <SelectItem value="本年">本年</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出报表
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Activity className="w-4 h-4 text-blue-500" />
              总标本数
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              {totalSamples.toLocaleString()}
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 同比 —
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FileCheck className="w-4 h-4 text-emerald-500" />
              已完成报告
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {totalCompleted.toLocaleString()}
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 同比 —
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-amber-500" />
              平均报告时效
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              —
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <TrendingDown className="w-3 h-3" /> —
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <PieChart className="w-4 h-4 text-purple-500" />
              完成率
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">
              {avgRate}%
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> —
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 科室统计 / 月度趋势 切换 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            {chartType === '科室统计' ? (
              <BarChart3 className="w-4 h-4 text-blue-600" />
            ) : (
              <LineChart className="w-4 h-4 text-blue-600" />
            )}
            {chartType === '科室统计' ? '各专业组工作量统计' : '月度标本量趋势'}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={chartType} onValueChange={setChartType}>
              <SelectTrigger className="h-8 w-32 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="科室统计">科室统计</SelectItem>
                <SelectItem value="月度趋势">月度趋势</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {chartType === '科室统计' ? (
            deptStats.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400">暂无统计数据</div>
            ) : (
              <div className="space-y-3">
                {deptStats.map((item) => (
                  <div key={item.dept} className="flex items-center gap-3">
                    <div className="w-24 text-sm text-slate-600">{item.dept}</div>
                    <div className="flex-1 h-8 bg-slate-100 rounded overflow-hidden relative">
                      <div
                        className="h-full bg-blue-500 rounded transition-all duration-500"
                        style={{ width: `${(item.total / maxTotal) * 100}%` }}
                      />
                      <div className="absolute inset-0 flex items-center px-2 text-xs font-medium text-white">
                        {item.total.toLocaleString()} 份
                      </div>
                    </div>
                    <div className="w-20 text-right">
                      <Badge variant="outline" className="text-xs">
                        {item.rate}%
                      </Badge>
                    </div>
                    <div className="w-20 text-right text-xs text-emerald-600">
                      +{item.yoy}%
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            monthlyTrend.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400">暂无月度趋势数据</div>
            ) : (
              <div className="space-y-2">
                {monthlyTrend.map((m) => {
                  const rate = m.samples > 0 ? ((m.reports / m.samples) * 100).toFixed(1) : '0';
                  const max = Math.max(...monthlyTrend.map((x) => x.samples));
                  return (
                    <div key={m.month} className="flex items-center gap-3">
                      <div className="w-16 text-sm text-slate-600">{m.month}</div>
                      <div className="flex-1 h-7 bg-slate-100 rounded overflow-hidden relative">
                        <div
                          className="h-full bg-emerald-500 rounded transition-all duration-500"
                          style={{ width: `${(m.samples / max) * 100}%` }}
                        />
                        <div className="absolute inset-0 flex items-center px-2 text-xs font-medium text-white">
                          {m.samples.toLocaleString()}
                        </div>
                      </div>
                      <div className="w-20 text-right text-sm text-slate-600">
                        完成率 {rate}%
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </CardContent>
      </Card>

      {/* 月度趋势表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            月度标本量趋势
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>月份</TableHead>
                <TableHead className="text-right">标本数</TableHead>
                <TableHead className="text-right">已出报告</TableHead>
                <TableHead className="text-right">完成率</TableHead>
                <TableHead className="text-right">环比增长</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monthlyTrend.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-sm text-slate-400">
                    暂无数据
                  </TableCell>
                </TableRow>
              ) : (
                monthlyTrend.map((m, idx) => {
                  const rate = m.samples > 0 ? ((m.reports / m.samples) * 100).toFixed(1) : '0';
                  const prev = idx > 0 ? monthlyTrend[idx - 1].samples : m.samples;
                  const growth = prev > 0 ? (((m.samples - prev) / prev) * 100).toFixed(1) : '0';
                  const growthPositive = Number(growth) >= 0;
                  return (
                    <TableRow key={m.month} className="hover:bg-slate-50">
                      <TableCell className="font-medium text-slate-700">{m.month}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-slate-600">{m.samples.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-emerald-600">{m.reports.toLocaleString()}</TableCell>
                      <TableCell className="text-right text-sm">{rate}%</TableCell>
                      <TableCell className="text-right">
                        <span className={`text-sm ${growthPositive ? 'text-emerald-600' : 'text-red-500'}`}>
                          {growthPositive ? '+' : ''}{growth}%
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
