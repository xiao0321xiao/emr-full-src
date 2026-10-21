import { useState } from 'react';
import {
  PieChart,
  TrendingDown,
  TrendingUp,
  DollarSign,
  BarChart3,
  Calendar,
  Download,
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

const COST_CATEGORIES = [
  { name: '人员经费', amount: 3680000, budget: 3500000, percent: 32.5, variance: 5.1, color: 'bg-blue-500' },
  { name: '药品支出', amount: 2560000, budget: 2600000, percent: 22.6, variance: -1.5, color: 'bg-emerald-500' },
  { name: '卫生材料', amount: 1420000, budget: 1400000, percent: 12.5, variance: 1.4, color: 'bg-amber-500' },
  { name: '设备折旧', amount: 1180000, budget: 1200000, percent: 10.4, variance: -1.7, color: 'bg-purple-500' },
  { name: '公用经费', amount: 890000, budget: 950000, percent: 7.9, variance: -6.3, color: 'bg-slate-500' },
  { name: '维修维护', amount: 560000, budget: 500000, percent: 4.9, variance: 12.0, color: 'bg-orange-500' },
  { name: '其他支出', amount: 1060000, budget: 1000000, percent: 9.2, variance: 6.0, color: 'bg-pink-500' },
];

const DEPT_COST = [
  { dept: '外科', cost: 1580000, budget: 1500000, variance: 5.3 },
  { dept: '内科', cost: 1420000, budget: 1450000, variance: -2.1 },
  { dept: '妇产科', cost: 890000, budget: 850000, variance: 4.7 },
  { dept: '儿科', cost: 720000, budget: 750000, variance: -4.0 },
  { dept: '骨科', cost: 680000, budget: 650000, variance: 4.6 },
  { dept: '急诊科', cost: 560000, budget: 600000, variance: -6.7 },
  { dept: '放射科', cost: 520000, budget: 500000, variance: 4.0 },
  { dept: '检验科', cost: 480000, budget: 450000, variance: 6.7 },
];

export default function HrpCostPage() {
  const [period, setPeriod] = useState('本月');
  const [viewMode, setViewMode] = useState('分类分析');

  const totalCost = COST_CATEGORIES.reduce((s, c) => s + c.amount, 0);
  const totalBudget = COST_CATEGORIES.reduce((s, c) => s + c.budget, 0);
  const variance = totalCost - totalBudget;
  const variancePercent = ((variance / totalBudget) * 100).toFixed(2);
  const maxCost = Math.max(...COST_CATEGORIES.map((c) => c.amount));

  const formatMoney = (num: number) => {
    if (num >= 10000) return `¥${(num / 10000).toFixed(1)}万`;
    return `¥${num.toLocaleString()}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-orange-600 flex items-center justify-center">
          <DollarSign className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">成本核算</h1>
          <p className="text-sm text-slate-500">科室成本 · 分类分析 · 预算执行</p>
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
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            导出报表
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <DollarSign className="w-4 h-4 text-orange-500" />
              本期总成本
            </div>
            <div className="text-2xl font-bold text-orange-600 mt-1">{formatMoney(totalCost)}</div>
            <div className="text-xs text-red-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 同比 +5.2%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <PieChart className="w-4 h-4 text-blue-500" />
              预算总额
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{formatMoney(totalBudget)}</div>
            <div className="text-xs text-slate-400 mt-1">年度预算</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-amber-500" />
              预算差异
            </div>
            <div className={`text-2xl font-bold mt-1 ${variance >= 0 ? 'text-red-500' : 'text-emerald-600'}`}>
              {variance >= 0 ? '+' : ''}{formatMoney(variance)}
            </div>
            <div className={`text-xs mt-1 ${variance >= 0 ? 'text-red-500' : 'text-emerald-500'}`}>
              {variance >= 0 ? '超支' : '节支'} {Math.abs(Number(variancePercent))}%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Calendar className="w-4 h-4 text-emerald-500" />
              执行进度
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {((totalCost / totalBudget) * 100).toFixed(1)}%
            </div>
            <div className="text-xs text-slate-400 mt-1">预算执行率</div>
          </CardContent>
        </Card>
      </div>

      {/* 视图切换 */}
      <div className="flex items-center gap-2">
        <Button
          variant={viewMode === '分类分析' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setViewMode('分类分析')}
        >
          分类分析
        </Button>
        <Button
          variant={viewMode === '科室成本' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setViewMode('科室成本')}
        >
          科室成本
        </Button>
      </div>

      {viewMode === '分类分析' ? (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <PieChart className="w-4 h-4 text-orange-600" />
              成本分类分析
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-3">
              {COST_CATEGORIES.map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <div className="w-24 text-sm text-slate-600">{item.name}</div>
                  <div className="flex-1 h-8 bg-slate-100 rounded overflow-hidden relative">
                    <div
                      className={`h-full ${item.color} rounded transition-all duration-500`}
                      style={{ width: `${(item.amount / maxCost) * 100}%` }}
                    />
                    <div className="absolute inset-0 flex items-center px-2 text-xs font-medium text-white">
                      {formatMoney(item.amount)}
                    </div>
                  </div>
                  <div className="w-20 text-right">
                    <Badge variant="outline" className="text-xs">
                      占比 {item.percent}%
                    </Badge>
                  </div>
                  <div className={`w-20 text-right text-xs font-medium ${item.variance >= 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                    {item.variance >= 0 ? '超支 ' : '节支 '}{Math.abs(item.variance)}%
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-orange-600" />
              科室成本排行
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>排名</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead className="text-right">本期成本</TableHead>
                  <TableHead className="text-right">预算</TableHead>
                  <TableHead className="text-right">差异</TableHead>
                  <TableHead className="text-right">差异率</TableHead>
                  <TableHead>执行情况</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DEPT_COST.map((dept, idx) => {
                  const diff = dept.cost - dept.budget;
                  return (
                    <TableRow key={dept.dept} className="hover:bg-slate-50">
                      <TableCell className="font-medium text-slate-700">{idx + 1}</TableCell>
                      <TableCell className="font-medium text-slate-800">{dept.dept}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-slate-700">{formatMoney(dept.cost)}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-slate-500">{formatMoney(dept.budget)}</TableCell>
                      <TableCell className={`text-right font-mono text-sm ${diff >= 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                        {diff >= 0 ? '+' : ''}{formatMoney(diff)}
                      </TableCell>
                      <TableCell className={`text-right text-sm ${dept.variance >= 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                        {dept.variance >= 0 ? '+' : ''}{dept.variance}%
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`text-xs ${dept.variance >= 0 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}
                        >
                          {dept.variance >= 0 ? '超预算' : '节支'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
