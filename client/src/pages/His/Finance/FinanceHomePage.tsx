import { useEffect, useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  PieChart,
  DollarSign,
  FileText,
  ChevronRight,
  BarChart3,
  Users,
  Stethoscope,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { getStatisticsOverview } from '@client/src/api/his';
import type { HisStatisticsOverview } from '@shared/api.interface';

const financeModules = [
  {
    icon: TrendingUp,
    title: '收入统计',
    desc: '门诊收入、住院收入、检查收入、药品收入统计分析',
    path: '/his/finance/dashboard',
    color: 'text-green-600 bg-green-50',
  },
  {
    icon: TrendingDown,
    title: '支出统计',
    desc: '药品采购、设备采购、人员成本、运营支出统计',
    path: '/hospital/hrp/finance/expense',
    color: 'text-red-600 bg-red-50',
  },
  {
    icon: FileText,
    title: '财务报表',
    desc: '日报表、月报表、季报表、年报表生成与导出',
    path: '/hospital/hrp/finance/report',
    color: 'text-blue-600 bg-blue-50',
  },
];

export default function FinanceHomePage() {
  const navigate = useNavigate();
  const [overview, setOverview] = useState<HisStatisticsOverview | null>(null);

  useEffect(() => {
    getStatisticsOverview()
      .then((data) => setOverview(data))
      .catch(() => setOverview(null));
  }, []);

  const ranking = useMemo(() => {
    const list = overview?.deptRevenueRanking ?? [];
    return [...list].sort((a, b) => Number(b.revenue) - Number(a.revenue)).slice(0, 8);
  }, [overview]);

  const maxRevenue = ranking.length > 0 ? Math.max(...ranking.map((r) => Number(r.revenue))) : 0;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">财务管理</h1>
        <p className="text-sm text-slate-500 mt-1">
          医院财务数据统计、分析与报表管理
        </p>
      </div>

      {/* 核心指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">¥{Number(overview?.todayRevenue ?? 0).toLocaleString()}</div>
                <div className="text-xs text-slate-600 mt-0.5">今日总收入</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
            </div>
            <div className="text-xs text-green-600 mt-2">今日已结算收费合计</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{overview?.todayRegistrations ?? 0}</div>
                <div className="text-xs text-slate-500 mt-0.5">今日挂号</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-red-500" />
              </div>
            </div>
            <div className="text-xs text-red-500 mt-2">含门诊与住院挂号</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{overview?.todayOutpatientVisits ?? 0}</div>
                <div className="text-xs text-slate-500 mt-0.5">今日门诊人次</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <div className="text-xs text-blue-600 mt-2">今日门诊收费人次</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{overview?.todayDischarges ?? 0}</div>
                <div className="text-xs text-slate-500 mt-0.5">今日出院</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-purple-600" />
              </div>
            </div>
            <div className="text-xs text-purple-600 mt-2">今日办理出院人数</div>
          </CardContent>
        </Card>
      </div>

      {/* 功能入口 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-600" />
            财务功能
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {financeModules.map((mod) => (
              <Card
                key={mod.title}
                className="border-slate-200 hover:border-green-300 hover:shadow-md transition-all cursor-pointer"
                onClick={() => navigate(mod.path)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${mod.color}`}>
                      <mod.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-slate-800">{mod.title}</h3>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      </div>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">{mod.desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 科室收入排行与运营指标 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <PieChart className="w-4 h-4 text-blue-600" />
              科室收入排行（今日）
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {ranking.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400">
                暂无科室收入数据，收费并关联科室后自动统计
              </div>
            ) : (
              ranking.map((row) => {
                const percent = maxRevenue > 0 ? Math.round((Number(row.revenue) / maxRevenue) * 100) : 0;
                return (
                  <div key={row.deptName}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-slate-700">{row.deptName}</span>
                      <span className="font-medium">¥{Number(row.revenue).toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="h-2 rounded-full bg-blue-500" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-green-600" />
              今日运营指标
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-xs text-slate-500">床位使用率</div>
                <div className="text-xl font-bold text-slate-800 mt-1">
                  {overview?.bedOccupancyRate ?? '—'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-xs text-slate-500">占用 / 总床位</div>
                <div className="text-xl font-bold text-slate-800 mt-1">
                  {overview ? `${overview.occupiedBeds} / ${overview.totalBeds}` : '—'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-xs text-slate-500">今日挂号</div>
                <div className="text-xl font-bold text-slate-800 mt-1">
                  {overview?.todayRegistrations ?? 0}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-xs text-slate-500">今日门诊人次</div>
                <div className="text-xl font-bold text-slate-800 mt-1">
                  {overview?.todayOutpatientVisits ?? 0}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 快速操作 */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => navigate('/his/finance/dashboard')}>
          <TrendingUp className="w-4 h-4 mr-2" />
          收入报表
        </Button>
        <Button variant="outline" onClick={() => navigate('/hospital/hrp/finance/report')}>
          <FileText className="w-4 h-4 mr-2" />
          财务报表
        </Button>
      </div>
    </div>
  );
}
