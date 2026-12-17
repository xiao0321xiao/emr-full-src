import { useMemo } from 'react';
import {
  TrendingUp,
  DollarSign,
  AlertCircle,
  Wallet,
  Clock,
  FileCheck,
  MessageSquareWarning,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { useInsuranceStorage } from './storage';
import type { Settlement, AuditRecord } from './storage';

export default function InsuranceDashboardPage() {
  const [settlements] = useInsuranceStorage<Settlement[]>('settlements', []);
  const [audits] = useInsuranceStorage<AuditRecord[]>('audits', []);

  // 今日统计
  const today = new Date().toISOString().slice(0, 10);
  const todaySettlements = settlements.filter((s) => s.date === today);
  const todayCount = todaySettlements.length;
  const todayAmount = todaySettlements.reduce((sum, s) => sum + s.totalFee, 0);

  // 本月统计
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthSettlements = settlements.filter((s) => s.date.startsWith(thisMonth));
  const monthIncome = monthSettlements.reduce((sum, s) => sum + s.insurancePay, 0);

  // 拒付率
  const rejectedCount = audits.filter((a) => a.status === 'rejected').length;
  const rejectionRate = audits.length > 0 ? ((rejectedCount / audits.length) * 100).toFixed(1) : '0.0';

  const stats = [
    { label: '今日结算人次', value: String(todayCount), unit: '人次', trend: '+0%', trendUp: true, icon: TrendingUp, color: 'bg-blue-500' },
    { label: '今日结算金额', value: (todayAmount / 10000).toFixed(1), unit: '万元', trend: '+0%', trendUp: true, icon: DollarSign, color: 'bg-emerald-500' },
    { label: '拒付率', value: rejectionRate, unit: '%', trend: '0%', trendUp: false, icon: AlertCircle, color: 'bg-amber-500' },
    { label: '本月医保收入', value: (monthIncome / 10000).toFixed(0), unit: '万元', trend: '+0%', trendUp: true, icon: Wallet, color: 'bg-purple-500' },
  ];

  // 近7日趋势（基于实际数据）
  const trendData = useMemo(() => {
    const days: { day: string; label: string; count: number; amount: number }[] = [];
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const daySettles = settlements.filter((s) => s.date === dateStr);
      days.push({
        day: weekDays[d.getDay()],
        label: dateStr.slice(5),
        count: daySettles.length,
        amount: daySettles.reduce((sum, s) => sum + s.totalFee, 0) / 10000,
      });
    }
    return days;
  }, [settlements]);

  const maxCount = Math.max(...trendData.map((d) => d.count), 1);
  const maxAmount = Math.max(...trendData.map((d) => d.amount), 1);

  // 医保类型分布
  const typeMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of settlements) {
      map[s.insuranceType] = (map[s.insuranceType] || 0) + 1;
    }
    return map;
  }, [settlements]);

  const insuranceTypes = Object.entries(typeMap).map(([name, value]) => ({ name, value }));
  const totalType = Math.max(insuranceTypes.reduce((sum, t) => sum + t.value, 0), 1);

  const colorList = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500', 'bg-pink-500', 'bg-cyan-500'];
  const insuranceTypesWithColor = insuranceTypes.map((t, i) => ({ ...t, color: colorList[i % colorList.length] }));

  // 拒付原因统计
  const rejectionMap = useMemo(() => {
    const map: Record<string, { amount: number; count: number }> = {};
    for (const a of audits.filter((x) => x.status === 'rejected')) {
      if (!map[a.problemType]) map[a.problemType] = { amount: 0, count: 0 };
      map[a.problemType].amount += a.amount;
      map[a.problemType].count += 1;
    }
    return map;
  }, [audits]);

  const rejectionReasons = Object.entries(rejectionMap)
    .map(([reason, data]) => ({ reason, amount: (data.amount / 10000).toFixed(1) + '万', count: data.count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map((item, idx) => ({ rank: idx + 1, ...item }));

  // 待处理任务
  const pendingAuditCount = audits.filter((a) => a.status === 'pending').length;
  const pendingSettleCount = settlements.filter((s) => s.status === 'pending').length;

  const tasks = [
    { title: '待审核', count: pendingAuditCount, icon: FileCheck, color: 'text-amber-500' },
    { title: '待结算', count: pendingSettleCount, icon: Clock, color: 'text-blue-500' },
    { title: '待申诉', count: 0, icon: MessageSquareWarning, color: 'text-red-500' },
  ];

  return (
    <div className="space-y-4">
      {/* 统计卡 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{stat.label}</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">
                      {stat.value}
                      <span className="text-sm font-normal text-slate-500 ml-1">{stat.unit}</span>
                    </p>
                    <p className={`text-xs mt-1 ${stat.trendUp ? 'text-emerald-600' : 'text-red-500'}`}>
                      {stat.trend} 较昨日
                    </p>
                  </div>
                  <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 结算趋势 */}
        <Card className="md:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">近7日结算趋势</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="flex items-center gap-6 mb-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-slate-600">结算人次</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-slate-600">结算金额(万元)</span>
              </div>
            </div>
            {trendData.every((d) => d.count === 0 && d.amount === 0) ? (
              <div className="h-48 flex items-center justify-center text-slate-400 text-sm">
                暂无数据，新增结算后自动生成趋势图
              </div>
            ) : (
              <div className="h-48 flex items-end gap-4 px-2">
                {trendData.map((d) => (
                  <div key={d.label} className="flex-1 flex flex-col items-center">
                    <div className="w-full flex gap-1 items-end h-40">
                      <div
                        className="flex-1 bg-blue-400 rounded-t transition-all hover:bg-blue-500"
                        style={{ height: `${(d.count / maxCount) * 100}%` }}
                      />
                      <div
                        className="flex-1 bg-emerald-400 rounded-t transition-all hover:bg-emerald-500"
                        style={{ height: `${(d.amount / maxAmount) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500 mt-2">{d.day}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 医保类型分布 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">医保类型分布</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="flex items-center justify-center mb-4">
              {insuranceTypes.length === 0 ? (
                <div className="w-36 h-36 rounded-full border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-400 text-xs">
                  暂无数据
                </div>
              ) : (
                <div
                  className="relative w-36 h-36 rounded-full flex items-center justify-center"
                  style={{
                    background: `conic-gradient(${insuranceTypesWithColor
                      .map((t, i, arr) => {
                        const prev = arr.slice(0, i).reduce((s, x) => s + x.value, 0);
                        const start = (prev / totalType) * 100;
                        const end = ((prev + t.value) / totalType) * 100;
                        const colorMap: Record<string, string> = {
                          'bg-blue-500': '#3b82f6',
                          'bg-emerald-500': '#10b981',
                          'bg-amber-500': '#f59e0b',
                          'bg-purple-500': '#a855f7',
                          'bg-pink-500': '#ec4899',
                          'bg-cyan-500': '#06b6d4',
                        };
                        return `${colorMap[t.color] || '#3b82f6'} ${start}% ${end}%`;
                      })
                      .join(', ')})`,
                  }}
                >
                  <div className="absolute inset-3 bg-white rounded-full flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-xl font-bold text-slate-800">{settlements.length}</p>
                      <p className="text-xs text-slate-500">结算总数</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-2">
              {insuranceTypesWithColor.map((t) => (
                <div key={t.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${t.color}`} />
                    <span className="text-slate-600">{t.name}</span>
                  </div>
                  <span className="text-slate-800 font-medium">{((t.value / totalType) * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 拒付原因排行 */}
        <Card className="md:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">拒付原因排行 TOP5</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {rejectionReasons.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">暂无拒付数据</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {rejectionReasons.map((item) => (
                  <div key={item.rank} className="flex items-center px-4 py-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                      item.rank <= 3 ? 'bg-red-500' : 'bg-slate-400'
                    }`}>
                      {item.rank}
                    </span>
                    <span className="ml-3 text-sm text-slate-700 flex-1">{item.reason}</span>
                    <span className="text-sm text-red-500 font-medium mr-4">{item.amount}</span>
                    <Badge variant="outline" className="text-xs">{item.count}笔</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 待处理任务 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">待处理任务</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {tasks.map((task) => {
              const Icon = task.icon;
              return (
                <div key={task.title} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors">
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${task.color}`} />
                    <span className="text-sm text-slate-700">{task.title}</span>
                  </div>
                  <Badge variant="destructive" className="text-xs">{task.count}</Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
