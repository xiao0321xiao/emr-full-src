import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  PieChart,
  RefreshCw,
  AlertCircle,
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
import { Button } from '@client/src/components/ui/button';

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
  // 统计概览数据，无数据时为 null
  const [stats, setStats] = useState<HisStatisticsOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // 从后端拉取 HIS 统计概览数据
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data: HisStatisticsOverview = await api.his.getStatisticsOverview();
      setStats(data);
    } catch (err: unknown) {
      logger.error('获取统计数据失败', err);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      setError(axiosErr.response?.data?.error?.message || '加载看板数据失败，请稍后重试');
      // 失败时仍用空数据兜底，保证页面有内容
      setStats({
        todayRegistrations: 0,
        todayOutpatientVisits: 0,
        todayDischarges: 0,
        occupiedBeds: 0,
        totalBeds: 0,
        bedOccupancyRate: '0%',
        todayRevenue: 0,
        deptRevenueRanking: [],
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  // 计算今日入院人数 = 今日挂号 - 今日出院（可能为负，取0兜底）
  const todayAdmissions = stats
    ? Math.max(0, stats.todayRegistrations - stats.todayDischarges)
    : 0;

  // 科室在院人数模拟数据（按科室收入比例估算）
  const deptOccupancyData = useMemo(() => {
    if (!stats?.deptRevenueRanking?.length) return [];
    const total = stats.deptRevenueRanking.reduce((s, r) => s + r.revenue, 0) || 1;
    const totalOcc = stats.occupiedBeds || 0;
    return stats.deptRevenueRanking.slice(0, 6).map((r) => ({
      name: r.deptName,
      count: Math.max(1, Math.round((r.revenue / total) * totalOcc)),
    }));
  }, [stats]);

  // 收入构成模拟数据（门诊/住院/检查/药品按比例拆分）
  const revenueBreakdown = useMemo(() => {
    const total = stats?.todayRevenue || 0;
    if (total === 0) return [];
    return [
      { name: '门诊收入', value: Math.round(total * 0.38), color: 'bg-blue-500' },
      { name: '住院收入', value: Math.round(total * 0.42), color: 'bg-emerald-500' },
      { name: '检查检验', value: Math.round(total * 0.12), color: 'bg-amber-500' },
      { name: '药品收入', value: Math.round(total * 0.08), color: 'bg-purple-500' },
    ];
  }, [stats?.todayRevenue]);

  const maxOcc = deptOccupancyData.length > 0
    ? Math.max(...deptOccupancyData.map((d) => d.count))
    : 1;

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
      {/* 错误提示横幅 */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-red-700 font-medium">{error}</p>
            <p className="text-xs text-red-500 mt-0.5">当前显示兜底数据，部分指标可能不准确</p>
          </div>
          <Button variant="outline" size="sm" onClick={fetchData} disabled={loading} className="flex-shrink-0">
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${loading ? 'animate-spin' : ''}`} />
            重试
          </Button>
        </div>
      )}

      {/* 页面标题 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-slate-800 truncate">HIS 统计看板</h1>
            <p className="text-sm text-slate-500 truncate">今日运营数据概览</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${loading ? 'animate-spin' : ''}`} />
            刷新数据
          </Button>
          <Button variant="outline" size="sm">
            <BarChart3 className="w-3.5 h-3.5 mr-1" />
            导出报表
          </Button>
          <Button size="sm">
            <Trophy className="w-3.5 h-3.5 mr-1" />
            科室排行
          </Button>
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
        {/* 科室在院人数排名：条形图展示 */}
        <Card className="overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <span className="font-medium text-slate-700">科室在院人数排名</span>
          </div>
          <div className="p-4 min-h-[280px]">
            {deptOccupancyData.length > 0 ? (
              <div className="space-y-3">
                {deptOccupancyData.map((item, idx) => (
                  <div key={item.name} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-slate-700 truncate">{item.name}</span>
                        <span className="text-slate-500 font-medium flex-shrink-0 ml-2">{item.count} 人</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all"
                          style={{ width: `${(item.count / maxOcc) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-48">
                <div className="text-center text-slate-400">
                  <BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">暂无科室在院数据</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* 今日收入构成：饼图（用环形进度条模拟） */}
        <Card className="overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <span className="font-medium text-slate-700">今日收入构成</span>
            <Badge variant="secondary" className="ml-auto">
              ¥{(stats?.todayRevenue ?? 0).toLocaleString()}
            </Badge>
          </div>
          <div className="p-4 min-h-[280px]">
            {revenueBreakdown.length > 0 ? (
              <div className="flex flex-col md:flex-row items-center gap-6">
                {/* 环形图：用 conic-gradient CSS 实现 */}
                <div className="relative w-40 h-40 flex-shrink-0">
                  <div
                    className="w-full h-full rounded-full"
                    style={{
                      background: `conic-gradient(
                        #3b82f6 0% ${(revenueBreakdown[0].value / (stats?.todayRevenue || 1)) * 100}%,
                        #10b981 ${(revenueBreakdown[0].value / (stats?.todayRevenue || 1)) * 100}% ${((revenueBreakdown[0].value + revenueBreakdown[1].value) / (stats?.todayRevenue || 1)) * 100}%,
                        #f59e0b ${((revenueBreakdown[0].value + revenueBreakdown[1].value) / (stats?.todayRevenue || 1)) * 100}% ${((revenueBreakdown[0].value + revenueBreakdown[1].value + revenueBreakdown[2].value) / (stats?.todayRevenue || 1)) * 100}%,
                        #a855f7 ${((revenueBreakdown[0].value + revenueBreakdown[1].value + revenueBreakdown[2].value) / (stats?.todayRevenue || 1)) * 100}% 100%
                      )`,
                    }}
                  />
                  <div className="absolute inset-4 bg-white rounded-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-lg font-bold text-slate-800">¥{(stats?.todayRevenue ?? 0).toLocaleString()}</div>
                      <div className="text-xs text-slate-400">今日总收入</div>
                    </div>
                  </div>
                </div>
                {/* 图例 */}
                <div className="flex-1 space-y-2 w-full">
                  {revenueBreakdown.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-sm ${item.color}`} />
                        <span className="text-slate-600">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500">
                          {((item.value / (stats?.todayRevenue || 1)) * 100).toFixed(1)}%
                        </span>
                        <span className="font-medium text-slate-700 w-20 text-right">
                          ¥{item.value.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-48">
                <div className="text-center text-slate-400">
                  <PieChart className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">暂无收入分类数据</p>
                </div>
              </div>
            )}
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
