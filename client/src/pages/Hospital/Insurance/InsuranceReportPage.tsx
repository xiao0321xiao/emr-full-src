import { useState, useMemo } from 'react';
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
import { useInsuranceStorage, exportToCSV } from './storage';
import type { Settlement } from './storage';

export default function InsuranceReportPage() {
  const [settlements] = useInsuranceStorage<Settlement[]>('settlements', []);
  const [period, setPeriod] = useState('本年');
  const [reportType, setReportType] = useState('月度趋势');

  // 根据时间段过滤
  const filteredSettlements = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const quarter = Math.floor(month / 3);

    return settlements.filter((s) => {
      const d = new Date(s.date);
      if (period === '本月') {
        return d.getFullYear() === year && d.getMonth() === month;
      }
      if (period === '本季度') {
        return d.getFullYear() === year && Math.floor(d.getMonth() / 3) === quarter;
      }
      return d.getFullYear() === year;
    });
  }, [settlements, period]);

  // 月度趋势数据
  const monthlyData = useMemo(() => {
    const months: { month: string; settlement: number; insurancePay: number; selfPay: number; count: number }[] = [];
    const now = new Date();
    const year = now.getFullYear();
    const monthCount = period === '本月' ? 1 : period === '本季度' ? 3 : 12;

    for (let i = monthCount - 1; i >= 0; i -= 1) {
      const m = new Date(year, now.getMonth() - i, 1);
      const monthStr = `${m.getMonth() + 1}月`;
      const monthKey = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`;
      const monthSettles = filteredSettlements.filter((s) => s.date.startsWith(monthKey));
      months.push({
        month: monthStr,
        settlement: monthSettles.reduce((s, x) => s + x.totalFee, 0),
        insurancePay: monthSettles.reduce((s, x) => s + x.insurancePay, 0),
        selfPay: monthSettles.reduce((s, x) => s + x.personalPay, 0),
        count: monthSettles.length,
      });
    }
    return months;
  }, [filteredSettlements, period]);

  // 科室统计
  const deptSettlement = useMemo(() => {
    const map: Record<string, { count: number; amount: number; insurance: number; self: number }> = {};
    for (const s of filteredSettlements) {
      if (!map[s.department]) {
        map[s.department] = { count: 0, amount: 0, insurance: 0, self: 0 };
      }
      map[s.department].count += 1;
      map[s.department].amount += s.totalFee;
      map[s.department].insurance += s.insurancePay;
      map[s.department].self += s.personalPay;
    }
    return Object.entries(map)
      .map(([dept, data]) => ({
        dept,
        count: data.count,
        amount: data.amount,
        insurance: data.insurance,
        self: data.self,
        ratio: data.amount > 0 ? (data.insurance / data.amount) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredSettlements]);

  const totalSettlement = monthlyData.reduce((s, m) => s + m.settlement, 0);
  const totalInsurance = monthlyData.reduce((s, m) => s + m.insurancePay, 0);
  const totalSelf = monthlyData.reduce((s, m) => s + m.selfPay, 0);
  const totalCount = monthlyData.reduce((s, m) => s + m.count, 0);
  const avgRatio = totalSettlement > 0 ? ((totalInsurance / totalSettlement) * 100).toFixed(1) : '0.0';

  const formatMoney = (num: number) => {
    if (num >= 10000) return `¥${(num / 10000).toFixed(1)}万`;
    return `¥${num.toLocaleString()}`;
  };

  const handleExport = () => {
    if (reportType === '月度趋势') {
      if (monthlyData.every((m) => m.count === 0)) {
        toast.warning('暂无数据可导出');
        return;
      }
      const headers = ['月份', '结算人次', '结算总金额', '医保支付', '个人自付', '报销比例'];
      const rows = monthlyData.map((m) => [
        m.month,
        m.count,
        m.settlement.toFixed(2),
        m.insurancePay.toFixed(2),
        m.selfPay.toFixed(2),
        m.settlement > 0 ? ((m.insurancePay / m.settlement) * 100).toFixed(1) + '%' : '0%',
      ]);
      exportToCSV(`医保月度趋势_${period}.csv`, headers, rows);
    } else {
      if (deptSettlement.length === 0) {
        toast.warning('暂无数据可导出');
        return;
      }
      const headers = ['排名', '科室', '结算人次', '结算金额', '医保支付', '个人自付', '报销比例'];
      const rows = deptSettlement.map((d, idx) => [
        idx + 1,
        d.dept,
        d.count,
        d.amount.toFixed(2),
        d.insurance.toFixed(2),
        d.self.toFixed(2),
        d.ratio.toFixed(1) + '%',
      ]);
      exportToCSV(`科室医保统计_${period}.csv`, headers, rows);
    }
    toast.success('导出成功');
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
          <Button variant="outline" size="sm" onClick={handleExport}>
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
            <div className="text-xs text-slate-400 mt-1">{period}累计</div>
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
            <div className="text-xs text-slate-400 mt-1">{period}累计</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-purple-500" />
              次均费用
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">
              ¥{totalCount > 0 ? (totalSettlement / totalCount).toFixed(0) : '0'}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {totalCount > 0 ? '实际平均' : '暂无数据'}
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
          {monthlyData.every((m) => m.count === 0) ? (
            <div className="py-16 text-center text-slate-400 text-sm">
              {period}暂无结算数据
            </div>
          ) : (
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
                  {monthlyData.map((m, idx) => {
                    const ratio = m.settlement > 0 ? ((m.insurancePay / m.settlement) * 100).toFixed(1) : '0';
                    const prev = idx > 0 ? monthlyData[idx - 1].settlement : m.settlement;
                    const growth = prev > 0 ? (((m.settlement - prev) / prev) * 100).toFixed(1) : '0';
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
                            {idx > 0 ? (growthPositive ? '+' : '') + growth + '%' : '-'}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <PieChart className="w-4 h-4 text-emerald-600" />
              科室医保结算排行
            </CardTitle>
          </CardHeader>
          {deptSettlement.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-sm">
              {period}暂无科室结算数据
            </div>
          ) : (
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
                  {deptSettlement.map((dept, idx) => (
                    <TableRow key={dept.dept} className="hover:bg-slate-50">
                      <TableCell className="font-medium text-slate-700">{idx + 1}</TableCell>
                      <TableCell className="font-medium text-slate-800">{dept.dept}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-slate-600">{dept.count.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-slate-700">{formatMoney(dept.amount)}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-blue-600">{formatMoney(dept.insurance)}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-amber-600">{formatMoney(dept.self)}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="text-xs">{dept.ratio.toFixed(1)}%</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
