import { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  PieChart,
  Calendar,
  Activity,
  FileCheck,
  Clock,
} from 'lucide-react';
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

const DEPT_STATS = [
  { dept: '临床化学', total: 5680, completed: 5420, pending: 260, rate: 95.4, yoy: 12.5 },
  { dept: '血液学', total: 8450, completed: 8210, pending: 240, rate: 97.2, yoy: 8.3 },
  { dept: '免疫学', total: 3240, completed: 3100, pending: 140, rate: 95.7, yoy: 15.2 },
  { dept: '微生物学', total: 1560, completed: 1420, pending: 140, rate: 91.0, yoy: 5.8 },
  { dept: '分子生物学', total: 980, completed: 940, pending: 40, rate: 95.9, yoy: 28.5 },
  { dept: '尿液/体液', total: 6230, completed: 6100, pending: 130, rate: 97.9, yoy: 6.2 },
  { dept: '凝血功能', total: 2870, completed: 2780, pending: 90, rate: 96.9, yoy: 10.1 },
  { dept: '血气分析', total: 1890, completed: 1850, pending: 40, rate: 97.9, yoy: 4.5 },
];

const MONTHLY_TREND = [
  { month: '1月', samples: 3200, reports: 3100 },
  { month: '2月', samples: 2800, reports: 2720 },
  { month: '3月', samples: 3500, reports: 3400 },
  { month: '4月', samples: 3800, reports: 3680 },
  { month: '5月', samples: 4100, reports: 3980 },
  { month: '6月', samples: 4300, reports: 4200 },
  { month: '7月', samples: 4500, reports: 4380 },
  { month: '8月', samples: 4200, reports: 4100 },
  { month: '9月', samples: 4800, reports: 4680 },
  { month: '10月', samples: 5100, reports: 4980 },
  { month: '11月', samples: 4900, reports: 4780 },
  { month: '12月', samples: 5300, reports: 5180 },
];

export default function LisStatisticsPage() {
  const [period, setPeriod] = useState('本月');
  const [chartType, setChartType] = useState('科室统计');

  const totalSamples = DEPT_STATS.reduce((s, d) => s + d.total, 0);
  const totalCompleted = DEPT_STATS.reduce((s, d) => s + d.completed, 0);
  const avgRate = ((totalCompleted / totalSamples) * 100).toFixed(1);
  const maxTotal = Math.max(...DEPT_STATS.map((d) => d.total));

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
          <Button variant="outline" size="sm">导出报表</Button>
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
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 同比 +11.2%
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
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 同比 +12.0%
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
              4.2 小时
            </div>
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingDown className="w-3 h-3" /> 缩短 0.5h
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
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 提升 1.2%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 科室统计 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            各专业组工作量统计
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
          <div className="space-y-3">
            {DEPT_STATS.map((item) => (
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
              {MONTHLY_TREND.map((m, idx) => {
                const rate = ((m.reports / m.samples) * 100).toFixed(1);
                const prev = idx > 0 ? MONTHLY_TREND[idx - 1].samples : m.samples;
                const growth = (((m.samples - prev) / prev) * 100).toFixed(1);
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
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
