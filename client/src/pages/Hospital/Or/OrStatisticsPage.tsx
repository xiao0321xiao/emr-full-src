import { useState } from 'react';
import { BarChart3, RefreshCw, Download, CalendarDays, TrendingUp, Scissors, Clock, DollarSign, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { Badge } from '@client/src/components/ui/badge';
import { exportToCsv } from '@client/src/utils/csv-export';

export default function OrStatisticsPage() {
  const [period, setPeriod] = useState('month');
  const [deptFilter, setDeptFilter] = useState('all');

  const stats = {
    totalSurgeries: 0,
    avgDuration: '0h 0min',
    totalRevenue: '¥0.00',
    avgSatisfaction: '0%',
  };

  const deptStats: { dept: string; count: number; avgDuration: string; revenue: number }[] = [];
  const monthlyTrend: { month: string; count: number }[] = [];
  const anesthesiaStats: { type: string; count: number; percent: number }[] = [];

  const handleRefresh = () => {
    toast.success('统计数据已刷新');
  };

  const handleExport = () => {
    const rows = deptStats.length > 0 ? deptStats : [
      { dept: '暂无数据', count: 0, avgDuration: '0h', revenue: 0 },
    ];
    exportToCsv(
      rows,
      [
        { key: 'dept', label: '科室' },
        { key: 'count', label: '手术台数' },
        { key: 'avgDuration', label: '平均时长' },
        { key: 'revenue', label: '收入(元)' },
      ],
      `手术统计报表_${period}_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success('统计报表已导出');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">统计分析</h1>
            <p className="text-sm text-slate-500">手术麻醉数据统计 · 趋势分析</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="w-4 h-4 mr-1" /> 刷新
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-600">统计周期：</span>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="h-8 w-32 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">本周</SelectItem>
                <SelectItem value="month">本月</SelectItem>
                <SelectItem value="quarter">本季度</SelectItem>
                <SelectItem value="year">本年度</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">科室：</span>
            <Select value={deptFilter} onValueChange={setDeptFilter}>
              <SelectTrigger className="h-8 w-36 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部科室</SelectItem>
                <SelectItem value="普通外科">普通外科</SelectItem>
                <SelectItem value="骨科">骨科</SelectItem>
                <SelectItem value="心胸外科">心胸外科</SelectItem>
                <SelectItem value="泌尿外科">泌尿外科</SelectItem>
                <SelectItem value="神经外科">神经外科</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 核心指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                <Scissors className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-800">{stats.totalSurgeries}</div>
                <div className="text-xs text-slate-500">手术总台数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Clock className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.avgDuration}</div>
                <div className="text-xs text-slate-500">平均手术时长</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.totalRevenue}</div>
                <div className="text-xs text-slate-500">手术收入</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center">
                <Users className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.avgSatisfaction}</div>
                <div className="text-xs text-slate-500">患者满意度</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 科室手术量统计 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              科室手术量统计
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {deptStats.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                暂无统计数据
              </div>
            ) : (
              <div className="space-y-3">
                {deptStats.map((item) => (
                  <div key={item.dept} className="flex items-center gap-3">
                    <div className="w-24 text-sm text-slate-600 flex-shrink-0">{item.dept}</div>
                    <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden relative">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: '0%' }}
                      />
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-white font-medium">
                        {item.count}台
                      </span>
                    </div>
                    <div className="w-20 text-right text-xs text-slate-500">
                      ¥{item.revenue.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 月度趋势 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-blue-600" />
              月度手术量趋势
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {monthlyTrend.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                暂无趋势数据
              </div>
            ) : (
              <div className="flex items-end justify-between h-40 gap-2">
                {monthlyTrend.map((item) => (
                  <div key={item.month} className="flex-1 flex flex-col items-center gap-1">
                    <div className="text-xs text-slate-500">{item.count}</div>
                    <div
                      className="w-full bg-blue-500 rounded-t transition-all"
                      style={{ height: '0%' }}
                    />
                    <div className="text-xs text-slate-500">{item.month}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 麻醉方式分布 */}
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              麻醉方式分布
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {anesthesiaStats.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                暂无麻醉方式统计数据
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {anesthesiaStats.map((item) => (
                  <div key={item.type} className="p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">{item.type}</Badge>
                      <span className="text-xs text-slate-500">{item.percent}%</span>
                    </div>
                    <div className="text-xl font-bold text-slate-800 mt-2">
                      {item.count}
                      <span className="text-xs font-normal text-slate-500 ml-1">例</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
