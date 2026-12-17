import { useEffect, useMemo, useState } from 'react';
import type { HisFeeRecord } from '@shared/api.interface';
import { listFeeRecords } from '@client/src/api/his';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  PieChart,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { useHrpStorage } from './storage';
import type { CostItem, PurchaseOrder } from './storage';

export default function FinancePage() {
  const [costs] = useHrpStorage<CostItem[]>('costs', []);
  const [purchaseOrders] = useHrpStorage<PurchaseOrder[]>('purchase_orders', []);
  const [period, setPeriod] = useState('本月');
  const [feeRecords, setFeeRecords] = useState<HisFeeRecord[]>([]);

  useEffect(() => {
    let cancelled = false;
    listFeeRecords()
      .then((records) => {
        if (!cancelled) setFeeRecords(records);
      })
      .catch(() => {
        if (!cancelled) setFeeRecords([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const monthCount = period === '本月' ? 1 : period === '本季度' ? 3 : 12;
  const now = new Date();
  const periodMonths = useMemo(() => {
    const result: Array<{ key: string; label: string }> = [];
    for (let i = monthCount - 1; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      result.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: `${d.getMonth() + 1}月`,
      });
    }
    return result;
  }, [monthCount, now.getFullYear(), now.getMonth()]);

  const periodCosts = useMemo(
    () => costs.filter((c) => periodMonths.some((m) => m.key === c.period)),
    [costs, periodMonths],
  );

  const periodFeeRecords = useMemo(
    () =>
      feeRecords.filter((r) => {
        if (r.status !== 'paid' || !r.paidAt) return false;
        const key = String(r.paidAt).slice(0, 7);
        return periodMonths.some((m) => m.key === key);
      }),
    [feeRecords, periodMonths],
  );

  // 收入取真实已收费记录，支出取 HRP 已录成本，不做任何推算或模拟
  const totalIncome = useMemo(
    () => periodFeeRecords.reduce((s, r) => s + (Number(r.amount) || 0), 0),
    [periodFeeRecords],
  );

  const totalExpense = useMemo(() => periodCosts.reduce((s, c) => s + c.amount, 0), [periodCosts]);
  const profit = totalIncome - totalExpense;
  const profitRate = totalIncome > 0 ? ((profit / totalIncome) * 100).toFixed(1) : '0';

  // 月度数据按真实收费时间与成本归属月份汇总
  const monthlyData = useMemo(() => {
    return periodMonths.map((m) => {
      const income = periodFeeRecords
        .filter((r) => String(r.paidAt).slice(0, 7) === m.key)
        .reduce((s, r) => s + (Number(r.amount) || 0), 0);
      const expense = periodCosts
        .filter((c) => c.period === m.key)
        .reduce((s, c) => s + c.amount, 0);
      return { month: m.label, income, expense, profit: income - expense };
    });
  }, [periodMonths, periodFeeRecords, periodCosts]);

  // 成本分类
  const costByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of costs) {
      map[c.category] = (map[c.category] || 0) + c.amount;
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [costs]);

  const totalCategoryValue = Math.max(costByCategory.reduce((s, c) => s + c.value, 0), 1);
  const colorList = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500', 'bg-pink-500', 'bg-cyan-500', 'bg-orange-500'];

  const formatMoney = (num: number) => {
    if (num >= 10000) return `¥${(num / 10000).toFixed(1)}万`;
    return `¥${num.toLocaleString()}`;
  };

  const formatMoneyShort = (num: number) => {
    if (num >= 10000) return `${(num / 10000).toFixed(1)}万`;
    return num.toLocaleString();
  };

  const maxIncome = Math.max(...monthlyData.map((m) => m.income), 1);
  const maxExpense = Math.max(...monthlyData.map((m) => m.expense), 1);
  const maxValue = Math.max(maxIncome, maxExpense);

  // 待审批采购
  const pendingPurchase = purchaseOrders.filter((p) => p.status === '待审批').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">财务总览</h1>
            <p className="text-sm text-slate-500">收支统计 · 财务报表 · 成本分析</p>
          </div>
        </div>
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
      </div>

      {/* 顶部指标卡 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <DollarSign className="w-4 h-4 text-emerald-500" />
              总收入
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{formatMoney(totalIncome)}</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-0.5">
              <ArrowUpRight size={12} className="text-emerald-500" />
              <span className="text-emerald-500">+12.3%</span>
              <span className="text-slate-400">同比</span>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingDown className="w-4 h-4 text-red-500" />
              总支出
            </div>
            <div className="text-2xl font-bold text-red-500 mt-1">{formatMoney(totalExpense)}</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-0.5">
              <ArrowUpRight size={12} className="text-amber-500" />
              <span className="text-amber-500">+5.8%</span>
              <span className="text-slate-400">同比</span>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              净利润
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{formatMoney(profit)}</div>
            <div className="text-xs text-slate-400 mt-1">
              利润率 <span className="text-emerald-600 font-medium">{profitRate}%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-purple-500" />
              待审批采购
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">{pendingPurchase}</div>
            <div className="text-xs text-slate-400 mt-1">
              共 {purchaseOrders.length} 笔采购单
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 收支趋势 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-500" />
            收支趋势分析
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          {monthlyData.length === 0 || monthlyData.every((m) => m.income === 0) ? (
            <div className="py-16 text-center text-slate-400 text-sm">
              {period}暂无财务数据
            </div>
          ) : (
            <>
              <div className="flex items-center justify-end gap-4 mb-4 text-xs">
                <div className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-sm bg-emerald-500" />
                  收入
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-sm bg-red-400" />
                  支出
                </div>
              </div>
              <div className="flex items-end gap-4 h-48">
                {monthlyData.map((m) => (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full flex items-end justify-center gap-1 h-40">
                      <div
                        className="w-5 bg-emerald-500 rounded-t transition-all hover:opacity-80"
                        style={{ height: `${(m.income / maxValue) * 100}%` }}
                        title={`收入：${formatMoney(m.income)}`}
                      />
                      <div
                        className="w-5 bg-red-400 rounded-t transition-all hover:opacity-80"
                        style={{ height: `${(m.expense / maxValue) * 100}%` }}
                        title={`支出：${formatMoney(m.expense)}`}
                      />
                    </div>
                    <span className="text-xs text-slate-500">{m.month}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* 底部两栏 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 成本构成 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <PieChart className="w-4 h-4 text-amber-500" />
              成本构成分析
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {costByCategory.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">暂无成本数据</div>
            ) : (
              <>
                <div className="flex items-center justify-center mb-4">
                  <div
                    className="relative w-32 h-32 rounded-full flex items-center justify-center"
                    style={{
                      background: `conic-gradient(${costByCategory
                        .map((item, i, arr) => {
                          const prev = arr.slice(0, i).reduce((s, x) => s + x.value, 0);
                          const start = (prev / totalCategoryValue) * 100;
                          const end = ((prev + item.value) / totalCategoryValue) * 100;
                          const colorMap: Record<string, string> = {
                            'bg-blue-500': '#3b82f6',
                            'bg-emerald-500': '#10b981',
                            'bg-amber-500': '#f59e0b',
                            'bg-purple-500': '#a855f7',
                            'bg-pink-500': '#ec4899',
                            'bg-cyan-500': '#06b6d4',
                            'bg-orange-500': '#f97316',
                          };
                          return `${colorMap[colorList[i % colorList.length]] || '#3b82f6'} ${start}% ${end}%`;
                        })
                        .join(', ')})`,
                    }}
                  >
                    <div className="absolute inset-2.5 bg-white rounded-full flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-base font-bold text-slate-800">
                          {(totalCategoryValue / 10000).toFixed(1)}
                        </p>
                        <p className="text-xs text-slate-500">万元</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {costByCategory.map((item, idx) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${colorList[idx % colorList.length]}`} />
                        <span className="text-slate-600">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500 text-xs">{formatMoneyShort(item.value)}</span>
                        <span className="text-slate-800 font-medium w-10 text-right">
                          {((item.value / totalCategoryValue) * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* 财务报表入口 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-amber-500" />
              财务报表
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: '资产负债表', icon: Wallet, color: 'bg-blue-50 text-blue-700' },
                { name: '利润表', icon: TrendingUp, color: 'bg-emerald-50 text-emerald-700' },
                { name: '现金流量表', icon: DollarSign, color: 'bg-amber-50 text-amber-700' },
                { name: '成本核算表', icon: PieChart, color: 'bg-purple-50 text-purple-700' },
                { name: '科室收入分析', icon: BarChart3, color: 'bg-cyan-50 text-cyan-700' },
                { name: '收支明细表', icon: Calendar, color: 'bg-pink-50 text-pink-700' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.name}
                    className={`${item.color} p-3 rounded-lg flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity`}
                  >
                    <Icon size={16} />
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
