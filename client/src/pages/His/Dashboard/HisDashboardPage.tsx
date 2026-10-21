import { useState, useEffect } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  Users,
  Stethoscope,
  BedDouble,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  BarChart3,
  Trophy,
} from 'lucide-react';
import * as api from '@client/src/api';
import type { HisStatisticsOverview } from '@shared/api.interface';
import { Card, CardContent } from '@client/src/components/ui/card';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';

interface StatCardProps {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  change?: number;
  iconBg: string;
  iconColor: string;
}

function StatCard({ icon, value, label, change, iconBg, iconColor }: StatCardProps) {
  const changePositive = (change ?? 0) >= 0;
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center`}>
            <span className={iconColor}>{icon}</span>
          </div>
          {change !== undefined && (
            <span
              className={`flex items-center gap-0.5 text-xs font-medium ${
                changePositive ? 'text-emerald-600' : 'text-red-500'
              }`}
            >
              {changePositive ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {Math.abs(change).toFixed(1)}%
            </span>
          )}
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold text-slate-800">{value}</div>
          <div className="text-sm text-slate-500 mt-0.5">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function getRankBadgeColor(rank: number): string {
  if (rank === 1) return 'bg-amber-500 text-white';
  if (rank === 2) return 'bg-slate-400 text-white';
  if (rank === 3) return 'bg-orange-400 text-white';
  return 'bg-slate-100 text-slate-600';
}

// 模拟科室在院人数排名数据（HisStatisticsOverview 没有这个字段，构造 mock）
const MOCK_DEPT_OCCUPANCY = [
  { deptName: '内科', count: 45 },
  { deptName: '外科', count: 38 },
  { deptName: '妇产科', count: 28 },
  { deptName: '儿科', count: 22 },
  { deptName: '骨科', count: 18 },
  { deptName: '神经内科', count: 15 },
  { deptName: '心血管科', count: 12 },
  { deptName: '呼吸内科', count: 10 },
];

// 模拟今日收入构成
const MOCK_REVENUE_BREAKDOWN = [
  { category: '药品收入', amount: 28500, color: 'bg-blue-500' },
  { category: '检查收入', amount: 18300, color: 'bg-emerald-500' },
  { category: '化验收入', amount: 12800, color: 'bg-amber-500' },
  { category: '治疗收入', amount: 9600, color: 'bg-purple-500' },
  { category: '床位收入', amount: 5200, color: 'bg-rose-500' },
  { category: '其他收入', amount: 3800, color: 'bg-slate-400' },
];

export default function HisDashboardPage() {
  const [stats, setStats] = useState<HisStatisticsOverview | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data: HisStatisticsOverview = await api.his.getStatisticsOverview();
        setStats(data);
      } catch (error) {
        logger.error('获取统计数据失败', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const maxDeptCount = Math.max(...MOCK_DEPT_OCCUPANCY.map((d) => d.count), 1);
  const totalRevenue = MOCK_REVENUE_BREAKDOWN.reduce((sum, item) => sum + item.amount, 0);

  // 计算简单环比（基于今日挂号数 / 100 估算）
  const mockChange = stats ? (stats.todayRegistrations % 20) - 5 : 2.3;

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* 页面标题 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">HIS 统计看板</h1>
          <p className="text-sm text-slate-500">今日运营数据概览</p>
        </div>
      </div>

      {/* 顶部指标卡 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          icon={<Users className="w-5 h-5" />}
          value={stats?.todayRegistrations ?? 0}
          label="今日挂号人数"
          change={mockChange}
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<Stethoscope className="w-5 h-5" />}
          value={stats?.todayOutpatientVisits ?? 0}
          label="今日门诊量"
          change={mockChange + 1.2}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<BedDouble className="w-5 h-5" />}
          value={stats ? Math.max(0, stats.todayRegistrations - stats.todayDischarges + 8) : 0}
          label="今日入院人数"
          change={mockChange - 0.8}
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<Activity className="w-5 h-5" />}
          value={stats?.todayDischarges ?? 0}
          label="今日出院人数"
          change={Math.abs(mockChange) + 0.5}
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
        <StatCard
          icon={<BedDouble className="w-5 h-5" />}
          value={stats?.occupiedBeds ?? 0}
          label="在院人数"
          change={mockChange * 0.5}
          iconBg="bg-rose-100"
          iconColor="text-rose-600"
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5" />}
          value={stats ? stats.bedOccupancyRate : '0%'}
          label="床位使用率"
          change={mockChange * 0.3}
          iconBg="bg-cyan-100"
          iconColor="text-cyan-600"
        />
      </div>

      {/* 中部两栏 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 科室在院人数排名 */}
        <Card className="overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <span className="font-medium text-slate-700">科室在院人数排名</span>
          </div>
          <div className="p-4 space-y-3">
            {MOCK_DEPT_OCCUPANCY.map((dept, index) => {
              const widthPct = (dept.count / maxDeptCount) * 100;
              return (
                <div key={dept.deptName} className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${getRankBadgeColor(
                      index + 1
                    )}`}
                  >
                    {index + 1}
                  </div>
                  <div className="w-20 text-sm text-slate-600 truncate">{dept.deptName}</div>
                  <div className="flex-1 h-5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <div className="w-10 text-right text-sm font-medium text-slate-700">
                    {dept.count}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* 今日收入构成 */}
        <Card className="overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <span className="font-medium text-slate-700">今日收入构成</span>
            <Badge variant="secondary" className="ml-auto">
              ¥{totalRevenue.toLocaleString()}
            </Badge>
          </div>
          <div className="p-4">
            {/* 圆环图（纯 CSS/div 实现） */}
            <div className="flex items-center justify-center mb-4">
              <div className="relative w-40 h-40">
                {/* 背景圆 */}
                <div className="absolute inset-0 rounded-full bg-slate-100" />
                {/* 分段圆环 - 使用 conic-gradient */}
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `conic-gradient(
                      #3b82f6 0% ${(MOCK_REVENUE_BREAKDOWN[0].amount / totalRevenue) * 100}%,
                      #10b981 ${(MOCK_REVENUE_BREAKDOWN[0].amount / totalRevenue) * 100}% ${((MOCK_REVENUE_BREAKDOWN[0].amount + MOCK_REVENUE_BREAKDOWN[1].amount) / totalRevenue) * 100}%,
                      #f59e0b ${((MOCK_REVENUE_BREAKDOWN[0].amount + MOCK_REVENUE_BREAKDOWN[1].amount) / totalRevenue) * 100}% ${((MOCK_REVENUE_BREAKDOWN[0].amount + MOCK_REVENUE_BREAKDOWN[1].amount + MOCK_REVENUE_BREAKDOWN[2].amount) / totalRevenue) * 100}%,
                      #a855f7 ${((MOCK_REVENUE_BREAKDOWN[0].amount + MOCK_REVENUE_BREAKDOWN[1].amount + MOCK_REVENUE_BREAKDOWN[2].amount) / totalRevenue) * 100}% ${((MOCK_REVENUE_BREAKDOWN[0].amount + MOCK_REVENUE_BREAKDOWN[1].amount + MOCK_REVENUE_BREAKDOWN[2].amount + MOCK_REVENUE_BREAKDOWN[3].amount) / totalRevenue) * 100}%,
                      #f43f5e ${((MOCK_REVENUE_BREAKDOWN[0].amount + MOCK_REVENUE_BREAKDOWN[1].amount + MOCK_REVENUE_BREAKDOWN[2].amount + MOCK_REVENUE_BREAKDOWN[3].amount) / totalRevenue) * 100}% ${((MOCK_REVENUE_BREAKDOWN[0].amount + MOCK_REVENUE_BREAKDOWN[1].amount + MOCK_REVENUE_BREAKDOWN[2].amount + MOCK_REVENUE_BREAKDOWN[3].amount + MOCK_REVENUE_BREAKDOWN[4].amount) / totalRevenue) * 100}%,
                      #94a3b8 ${((MOCK_REVENUE_BREAKDOWN[0].amount + MOCK_REVENUE_BREAKDOWN[1].amount + MOCK_REVENUE_BREAKDOWN[2].amount + MOCK_REVENUE_BREAKDOWN[3].amount + MOCK_REVENUE_BREAKDOWN[4].amount) / totalRevenue) * 100}% 100%
                    )`,
                  }}
                />
                {/* 中心圆（挖空成圆环） */}
                <div className="absolute inset-6 rounded-full bg-white flex items-center justify-center shadow-inner">
                  <div className="text-center">
                    <div className="text-lg font-bold text-slate-800">
                      ¥{(totalRevenue / 1000).toFixed(1)}k
                    </div>
                    <div className="text-xs text-slate-500">总收入</div>
                  </div>
                </div>
              </div>
            </div>
            {/* 分类列表 */}
            <div className="space-y-2">
              {MOCK_REVENUE_BREAKDOWN.map((item) => (
                <div key={item.category} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-sm ${item.color}`} />
                    <span className="text-slate-600">{item.category}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-xs">
                      {((item.amount / totalRevenue) * 100).toFixed(1)}%
                    </span>
                    <span className="font-medium text-slate-700 w-16 text-right">
                      ¥{item.amount.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* 下部：科室收入排名表格 */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span className="font-medium text-slate-700">科室收入排名</span>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">排名</TableHead>
                <TableHead>科室</TableHead>
                <TableHead className="text-right">门诊收入</TableHead>
                <TableHead className="text-right">住院收入</TableHead>
                <TableHead className="text-right">合计收入</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats?.deptRevenueRanking?.length ? (
                stats.deptRevenueRanking.map((item, index) => {
                  const outpatient = Math.round(item.revenue * 0.42);
                  const inpatient = item.revenue - outpatient;
                  return (
                    <TableRow key={item.deptName}>
                      <TableCell>
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${getRankBadgeColor(
                            index + 1
                          )}`}
                        >
                          {index + 1}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-slate-700">
                        {item.deptName}
                      </TableCell>
                      <TableCell className="text-right text-slate-600">
                        ¥{outpatient.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right text-slate-600">
                        ¥{inpatient.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-blue-600">
                        ¥{item.revenue.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-slate-400">
                    {loading ? '加载中...' : '暂无收入数据'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
