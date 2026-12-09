import { useState, useEffect } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { usePageLoadTimer } from '@client/src/hooks/usePageLoadTimer';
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
  PieChart,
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
import { Skeleton } from '@client/src/components/ui/skeleton';

/** 顶部统计卡片组件：展示单一指标数值与环比变化 */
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

/** 排名徽章颜色：前3名使用金银铜配色，其余为灰色 */
function getRankBadgeColor(rank: number): string {
  if (rank === 1) return 'bg-amber-500 text-white';
  if (rank === 2) return 'bg-slate-400 text-white';
  if (rank === 3) return 'bg-orange-400 text-white';
  return 'bg-slate-100 text-slate-600';
}

export default function HisDashboardPage() {
  usePageLoadTimer('his/dashboard');
  // 统计概览数据，无数据时为 null
  const [stats, setStats] = useState<HisStatisticsOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [deptRank, setDeptRank] = useState<{ name: string; count: number }[]>([]);
  const [todayAdmissions, setTodayAdmissions] = useState(0);

  // 从后端拉取 HIS 统计概览数据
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
    api.his.listInpatients({ page: 1, pageSize: 500 })
      .then((res) => {
        const items = res.items || [];
        const today = new Date();
        const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        setTodayAdmissions(items.filter((ip) => String(ip.admissionDate || '').slice(0, 10) === todayKey).length);
        const admitted = items.filter((ip) => ip.status === 'admitted');
        const grouped = new Map<string, number>();
        admitted.forEach((ip) => {
          const name = ip.currentDeptName || ip.admittingDeptName || '未分科';
          grouped.set(name, (grouped.get(name) || 0) + 1);
        });
        setDeptRank(
          Array.from(grouped.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count),
        );
      })
      .catch((error) => logger.error('获取在院患者数据失败', error));
  }, []);

  // 今日入院人数由在院患者入院日期实时统计


  // 加载骨架屏：与统计卡数量一致的占位块
  if (loading && !stats) {
    return (
      <div className="p-4 md:p-6 space-y-5">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="w-36 h-6" />
            <Skeleton className="w-24 h-4" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
        </div>
        <Skeleton className="h-64 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">HIS 统计看板</h1>
          <p className="text-sm text-slate-500">今日运营数据概览</p>
        </div>
      </div>

      {/* 顶部指标卡：6 项核心运营指标 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          icon={<Users className="w-5 h-5" />}
          value={stats?.todayRegistrations ?? 0}
          label="今日挂号人数"
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<Stethoscope className="w-5 h-5" />}
          value={stats?.todayOutpatientVisits ?? 0}
          label="今日门诊量"
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<BedDouble className="w-5 h-5" />}
          value={todayAdmissions}
          label="今日入院人数"
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<Activity className="w-5 h-5" />}
          value={stats?.todayDischarges ?? 0}
          label="今日出院人数"
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
        <StatCard
          icon={<BedDouble className="w-5 h-5" />}
          value={stats?.occupiedBeds ?? 0}
          label="在院人数"
          iconBg="bg-rose-100"
          iconColor="text-rose-600"
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5" />}
          value={stats?.bedOccupancyRate || '0%'}
          label="床位使用率"
          iconBg="bg-cyan-100"
          iconColor="text-cyan-600"
        />
      </div>

      {/* 中部两栏：科室在院人数排名 + 今日收入构成 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 科室在院人数排名：按在院患者实时统计 */}
        <Card className="overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <span className="font-medium text-slate-700">科室在院人数排名</span>
          </div>
          {deptRank.length === 0 ? (
            <div className="p-4 flex items-center justify-center min-h-[280px]">
              <div className="text-center text-slate-400">
                <BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">暂无科室在院数据</p>
              </div>
            </div>
          ) : (
            <div className="p-4 space-y-3 min-h-[280px]">
              {deptRank.map((d) => {
                const max = deptRank[0]?.count || 1;
                return (
                  <div key={d.name}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-slate-700">{d.name}</span>
                      <span className="text-slate-500">{d.count} 人</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-blue-500" style={{ width: `${Math.max(4, (d.count / max) * 100)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* 今日收入构成：当前无真实明细数据时显示空状态，展示今日总收入 */}
        <Card className="overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <span className="font-medium text-slate-700">今日收入构成</span>
            <Badge variant="secondary" className="ml-auto">
              ¥{(stats?.todayRevenue ?? 0).toLocaleString()}
            </Badge>
          </div>
          <div className="p-4 flex items-center justify-center min-h-[280px]">
            <div className="text-center text-slate-400">
              <PieChart className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">暂无收入分类数据</p>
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
                <TableHead className="text-right">收入合计</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats?.deptRevenueRanking?.length ? (
                stats.deptRevenueRanking.map((item, index) => {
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
                      <TableCell className="text-right font-semibold text-blue-600">
                        ¥{item.revenue.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8 text-slate-400">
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
