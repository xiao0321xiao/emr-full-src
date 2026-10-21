import { useState } from 'react';
import {
  FileBarChart,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  AlertTriangle,
  Calendar,
  Download,
  PieChart,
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

const MONTHLY_DATA = [
  { month: '1月', settlement: 1250000, insurancePay: 850000, selfPay: 400000, count: 1280 },
  { month: '2月', settlement: 1080000, insurancePay: 735000, selfPay: 345000, count: 1120 },
  { month: '3月', settlement: 1380000, insurancePay: 945000, selfPay: 435000, count: 1420 },
  { month: '4月', settlement: 1420000, insurancePay: 972000, selfPay: 448000, count: 1450 },
  { month: '5月', settlement: 1580000, insurancePay: 1080000, selfPay: 500000, count: 1620 },
  { month: '6月', settlement: 1650000, insurancePay: 1130000, selfPay: 520000, count: 1680 },
  { month: '7月', settlement: 1720000, insurancePay: 1175000, selfPay: 545000, count: 1750 },
  { month: '8月', settlement: 1680000, insurancePay: 1150000, selfPay: 530000, count: 1720 },
  { month: '9月', settlement: 1820000, insurancePay: 1245000, selfPay: 575000, count: 1850 },
  { month: '10月', settlement: 1950000, insurancePay: 1335000, selfPay: 615000, count: 1980 },
];

const DEPT_SETTLEMENT = [
  { dept: '内科', count: 3850, amount: 4580000, insurance: 3210000, self: 1370000, ratio: 70.1 },
  { dept: '外科', count: 2420, amount: 5860000, insurance: 3980000, self: 1880000, ratio: 67.9 },
  { dept: '妇产科', count: 1850, amount: 1680000, insurance: 1260000, self: 420000, ratio: 75.0 },
  { dept: '儿科', count: 2180, amount: 980000, insurance: 780000, self: 200000, ratio: 79.6 },
  { dept: '骨科', count: 1560, amount: 3250000, insurance: 2180000, self: 1070000, ratio: 67.1 },
  { dept: '肿瘤科', count: 890, amount: 4120000, insurance: 2850000, self: 1270000, ratio: 69.2 },
  { dept: '心血管内科', count: 1420, amount: 3580000, insurance: 2480000, self: 1100000, ratio: 69.3 },
  { dept: '神经内科', count: 1180, amount: 2150000, insurance: 1520000, self: 630000, ratio: 70.7 },
];

export default function InsuranceReportPage() {
  const [period, setPeriod] = useState('本年');
  const [reportType, setReportType] = useState('月度趋势');

  const totalSettlement = MONTHLY_DATA.reduce((s, m) => s + m.settlement, 0);
  const totalInsurance = MONTHLY_DATA.reduce((s, m) => s + m.insurancePay, 0);
  const totalSelf = MONTHLY_DATA.reduce((s, m) => s + m.selfPay, 0);
  const totalCount = MONTHLY_DATA.reduce((s, m) => s + m.count, 0);
  const avgRatio = ((totalInsurance / totalSettlement) * 100).toFixed(1);

  const formatMoney = (num: number) => {
    if (num >= 10000) return `¥${(num / 10000).toFixed(1)}万`;
    return `¥${num.toLocaleString()}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
          <FileBarChart className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">统计报表</h1>
          <p className="text-sm text-slate-500">医保结算统计 · 报销分析 · 科室排名</p>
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
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <DollarSign className="w-4 h-4 text-emerald-500" />
              结算总金额
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{formatMoney(totalSettlement)}</div>
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 同比 +8.5%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <PieChart className="w-4 h-4 text-blue-500" />
              医保支付
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{formatMoney(totalInsurance)}</div>
            <div className="text-xs text-slate-400 mt-1">占比 {avgRatio}%</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users className="w-4 h-4 text-amber-500" />
              结算人次
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{totalCount.toLocaleString()}</div>
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 同比 +6.2%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-purple-500" />
              次均费用
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">
              ¥{(totalSettlement / totalCount).toFixed(0)}
            </div>
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingDown className="w-3 h-3" /> 同比 -2.1%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 视图切换 */}
      <div className="flex items-center gap-2">
        <Button
          variant={reportType === '月度趋势' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setReportType('月度趋势')}
        >
          月度趋势
        </Button>
        <Button
          variant={reportType === '科室统计' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setReportType('科室统计')}
        >
          科室统计
        </Button>
      </div>

      {reportType === '月度趋势' ? (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              月度医保结算趋势
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>月份</TableHead>
                  <TableHead className="text-right">结算人次</TableHead>
                  <TableHead className="text-right">结算总金额</TableHead>
                  <TableHead className="text-right">医保支付</TableHead>
                  <TableHead className="text-right">个人自付</TableHead>
                  <TableHead className="text-right">报销比例</TableHead>
                  <TableHead className="text-right">环比</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MONTHLY_DATA.map((m, idx) => {
                  const ratio = ((m.insurancePay / m.settlement) * 100).toFixed(1);
                  const prev = idx > 0 ? MONTHLY_DATA[idx - 1].settlement : m.settlement;
                  const growth = (((m.settlement - prev) / prev) * 100).toFixed(1);
                  const growthPositive = Number(growth) >= 0;
                  return (
                    <TableRow key={m.month} className="hover:bg-slate-50">
                      <TableCell className="font-medium text-slate-700">{m.month}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-slate-600">{m.count.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-slate-700">{formatMoney(m.settlement)}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-blue-600">{formatMoney(m.insurancePay)}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-amber-600">{formatMoney(m.selfPay)}</TableCell>
                      <TableCell className="text-right text-sm">{ratio}%</TableCell>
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
      ) : (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <PieChart className="w-4 h-4 text-emerald-600" />
              科室医保结算排行
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>排名</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead className="text-right">结算人次</TableHead>
                  <TableHead className="text-right">结算金额</TableHead>
                  <TableHead className="text-right">医保支付</TableHead>
                  <TableHead className="text-right">个人自付</TableHead>
                  <TableHead className="text-right">报销比例</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DEPT_SETTLEMENT.map((dept, idx) => (
                  <TableRow key={dept.dept} className="hover:bg-slate-50">
                    <TableCell className="font-medium text-slate-700">{idx + 1}</TableCell>
                    <TableCell className="font-medium text-slate-800">{dept.dept}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-slate-600">{dept.count.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-slate-700">{formatMoney(dept.amount)}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-blue-600">{formatMoney(dept.insurance)}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-amber-600">{formatMoney(dept.self)}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="text-xs">{dept.ratio}%</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
