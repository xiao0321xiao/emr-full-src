import { useState, useMemo } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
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

  const [surgeries] = useLocalStorage<{ id: string; room: string; startTime: string; duration: number; patient: string; surgery: string; surgeon: string; type: string; anesthesiaType: string; surgeryDate?: string }[]>('or_surgeries', []);
  const [billingItems] = useLocalStorage<{ id: string; category: string; name: string; amount: number; time: string }[]>('or_billing_items', []);

  const filteredSurgeries = useMemo(() => {
    if (deptFilter === 'all') return surgeries;
    return surgeries.filter((s) => s.type === deptFilter);
  }, [surgeries, deptFilter]);

  const totalDuration = filteredSurgeries.reduce((sum, s) => sum + (s.duration || 0), 0);
  const totalRevenue = billingItems.reduce((sum, i) => sum + i.amount, 0);

  const stats = {
    totalSurgeries: filteredSurgeries.length,
    avgDuration: filteredSurgeries.length > 0 ? `${(totalDuration / filteredSurgeries.length).toFixed(1)}h` : '0h',
    totalRevenue: `¥${totalRevenue.toFixed(2)}`,
    avgSatisfaction: filteredSurgeries.length > 0 ? '—' : '0%',
  };

  const deptMap = useMemo(() => {
    const map = new Map<string, { count: number; totalDuration: number }>();
    for (const s of surgeries) {
      const key = s.type || '未分类';
      const existing = map.get(key) || { count: 0, totalDuration: 0 };
      map.set(key, {
        count: existing.count + 1,
        totalDuration: existing.totalDuration + (s.duration || 0),
      });
    }
    return map;
  }, [surgeries]);

  const deptStats = useMemo(() => {
    const result: { dept: string; count: number; avgDuration: string; revenue: number }[] = [];
    deptMap.forEach((val, dept) => {
      result.push({
        dept,
        count: val.count,
        avgDuration: val.count > 0 ? `${(val.totalDuration / val.count).toFixed(1)}h` : '0h',
        revenue: 0,
      });
    });
    return result.sort((a, b) => b.count - a.count);
  }, [deptMap]);

  const maxDeptCount = deptStats.length > 0 ? Math.max(...deptStats.map((d) => d.count)) : 1;

  const monthlyTrend = useMemo(() => {
    const monthMap = new Map<string, number>();
    const now = new Date();
    const months: string[] = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getMonth() + 1}月`;
      months.push(key);
      monthMap.set(key, 0);
    }
    for (const s of surgeries) {
      if (s.surgeryDate) {
        const d = new Date(s.surgeryDate);
        const key = `${d.getMonth() + 1}月`;
        if (monthMap.has(key)) {
          monthMap.set(key, (monthMap.get(key) || 0) + 1);
        }
      }
    }
    return months.map((m) => ({ month: m, count: monthMap.get(m) || 0 }));
  }, [surgeries]);

  const maxMonthlyCount = monthlyTrend.length > 0 ? Math.max(...monthlyTrend.map((m) => m.count), 1) : 1;

  const anesthesiaStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of surgeries) {
      const key = s.anesthesiaType || '未指定';
      map.set(key, (map.get(key) || 0) + 1);
    }
    const total = surgeries.length;
    const result: { type: string; count: number; percent: number }[] = [];
    map.forEach((count, type) => {
      result.push({
        type,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      });
    });
    return result.sort((a, b) => b.count - a.count);
  }, [surgeries]);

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
                 {Array.from(deptMap.keys()).map((dept) => (
                   <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                 ))}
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
                         style={{ width: `${(item.count / maxDeptCount) * 100}%` }}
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
                       style={{ height: `${(item.count / maxMonthlyCount) * 100}%`, minHeight: item.count > 0 ? '4px' : '0' }}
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
