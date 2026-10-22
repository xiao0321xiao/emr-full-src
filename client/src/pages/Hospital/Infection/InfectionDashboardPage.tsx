import { useState, useEffect } from 'react';
import {
  Activity,
  Percent,
  AlertTriangle,
  Bug,
  Pill,
  TrendingDown,
  TrendingUp,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';

interface InfectionCase {
  id: string;
  patientName: string;
  patientId: string;
  dept: string;
  site: string;
  date: string;
  pathogen: string;
  type: string;
  reportStatus: string;
  reporterId: string;
  reporterName: string;
}

interface OutbreakAlert {
  id: string;
  name: string;
  dept: string;
  pathogen: string;
  cases: number;
  threshold: number;
  level: 'high' | 'medium' | 'low';
  status: 'active' | 'investigating' | 'controlled' | 'monitoring' | 'closed';
  detectedAt: string;
  investigatorId: string;
  investigatorName: string;
}

const STORAGE_CASES = 'infection_cases';
const STORAGE_ALERTS = 'infection_outbreak_alerts';

export default function InfectionDashboardPage() {
  const [cases, setCases] = useState<InfectionCase[]>([]);
  const [alerts, setAlerts] = useState<OutbreakAlert[]>([]);

  useEffect(() => {
    const savedCases = localStorage.getItem(STORAGE_CASES);
    if (savedCases) {
      try { setCases(JSON.parse(savedCases)); } catch { /* ignore */ }
    }
    const savedAlerts = localStorage.getItem(STORAGE_ALERTS);
    if (savedAlerts) {
      try { setAlerts(JSON.parse(savedAlerts)); } catch { /* ignore */ }
    }
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const todayReported = cases.filter((c) => c.date === today).length;
  const activeInfections = cases.filter((c) => c.reportStatus !== '已出院').length;
  const unreported = cases.filter((c) => c.reportStatus === '未报告').length;
  const totalCases = cases.length;
  const reportRate = totalCases > 0 ? (((totalCases - unreported) / totalCases) * 100).toFixed(1) : '0.0';
  const missedRate = totalCases > 0 ? ((unreported / totalCases) * 100).toFixed(1) : '0.0';

  const activeAlerts = alerts.filter((a) => a.status === 'active' || a.status === 'investigating').length;
  const highRiskAlerts = alerts.filter((a) => a.level === 'high').length;

  const stats = [
    { label: '今日上报', value: String(todayReported), unit: '例', icon: FileText, color: 'bg-blue-500', trend: '', trendUp: true },
    { label: '在院感染', value: String(activeInfections), unit: '例', icon: Bug, color: 'bg-emerald-500', trend: '', trendUp: true },
    { label: '漏报率', value: missedRate, unit: '%', icon: AlertTriangle, color: 'bg-amber-500', trend: '', trendUp: unreported > 0 },
    { label: '活跃预警', value: String(activeAlerts), unit: '条', icon: Activity, color: 'bg-red-500', trend: '', trendUp: activeAlerts > 0 },
    { label: '报告率', value: reportRate, unit: '%', icon: Percent, color: 'bg-purple-500', trend: '', trendUp: true },
  ];

  // 按科室统计
  const deptMap = new Map<string, number>();
  cases.forEach((c) => {
    deptMap.set(c.dept, (deptMap.get(c.dept) || 0) + 1);
  });
  const deptData = Array.from(deptMap.entries())
    .map(([dept, count]) => ({ dept, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  const maxDeptCount = deptData.length > 0 ? Math.max(...deptData.map((d) => d.count)) : 1;

  // 按感染部位统计
  const siteMap = new Map<string, number>();
  cases.forEach((c) => {
    siteMap.set(c.site || '其他', (siteMap.get(c.site || '其他') || 0) + 1);
  });
  const siteDistribution = Array.from(siteMap.entries()).map(([name, value]) => ({ name, value }));
  const totalSites = siteDistribution.reduce((s, t) => s + t.value, 0);
  const siteColors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-red-500', 'bg-purple-500', 'bg-slate-400'];

  // 近6个月趋势（空数据则显示空图表）
  const monthLabels: string[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthLabels.push(`${d.getMonth() + 1}月`);
  }
  const trendData = monthLabels.map((month, idx) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + idx, 1);
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const count = cases.filter((c) => c.date.startsWith(monthStr)).length;
    return { month, cases: count, rate: 0 };
  });
  const maxTrend = Math.max(...trendData.map((d) => d.cases), 1);

  // 高风险预警
  const highWarnings = alerts.filter((a) => a.level === 'high').slice(0, 5);

  const levelConfig: Record<string, { label: string; className: string }> = {
    high: { label: '高风险', className: 'bg-red-100 text-red-700 border-red-200' },
    medium: { label: '中风险', className: 'bg-amber-100 text-amber-700 border-amber-200' },
    low: { label: '低风险', className: 'bg-blue-100 text-blue-700 border-blue-200' },
  };

  return (
    <div className="space-y-4">
      {/* 统计卡 */}
      <div className="grid grid-cols-5 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="text-xl font-bold text-slate-800 mt-1">
                      {stat.value}
                      <span className="text-xs font-normal text-slate-500 ml-1">{stat.unit}</span>
                    </p>
                    <p className={`text-xs mt-1 flex items-center gap-1 ${stat.trendUp ? 'text-red-500' : 'text-emerald-600'}`}>
                      {stat.trendUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                      {stat.trend || '暂无数据'}
                    </p>
                  </div>
                  <div className={`w-9 h-9 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* 感染趋势 */}
        <Card className="col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">近6个月感染病例趋势</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {trendData.every((d) => d.cases === 0) ? (
              <div className="h-48 flex items-center justify-center text-sm text-slate-400">
                暂无数据，新增感染病例后显示趋势
              </div>
            ) : (
              <div className="h-48 relative">
                <div className="absolute inset-0 flex flex-col justify-between">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="border-t border-slate-100" />
                  ))}
                </div>
                <svg className="w-full h-full" viewBox={`0 0 600 180`} preserveAspectRatio="none">
                  <polyline
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    points={trendData.map((d, i) => `${50 + i * 100},${180 - (d.cases / maxTrend) * 160 - 10}`).join(' ')}
                  />
                  {trendData.map((d, i) => (
                    <circle
                      key={i}
                      cx={50 + i * 100}
                      cy={180 - (d.cases / maxTrend) * 160 - 10}
                      r="4"
                      fill="#3b82f6"
                      stroke="#fff"
                      strokeWidth="2"
                    />
                  ))}
                </svg>
                <div className="flex justify-between px-8 text-xs text-slate-500 -mt-2">
                  {trendData.map((d) => (
                    <span key={d.month}>{d.month}</span>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center gap-6 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 bg-blue-500" />
                <span className="text-slate-600">病例数(例)</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 感染部位分布 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">感染部位分布</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {siteDistribution.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-sm text-slate-400">
                暂无数据
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-32 h-32 rounded-full"
                    style={{
                      background: `conic-gradient(${siteDistribution.map((t, i) => {
                        const pct = (t.value / totalSites) * 100;
                        const start = siteDistribution.slice(0, i).reduce((s, x) => s + (x.value / totalSites) * 100, 0);
                        const color = siteColors[i % siteColors.length].replace('bg-', '');
                        const colorMap: Record<string, string> = {
                          'blue-500': '#3b82f6',
                          'emerald-500': '#10b981',
                          'amber-500': '#f59e0b',
                          'red-500': '#ef4444',
                          'purple-500': '#8b5cf6',
                          'slate-400': '#94a3b8',
                        };
                        return `${colorMap[color] || '#94a3b8'} ${start}% ${start + pct}%`;
                      }).join(', ')})`
                    }}
                  >
                    <div className="absolute inset-3 bg-white rounded-full flex items-center justify-center">
                      <span className="text-lg font-bold text-slate-800">{totalSites}例</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {siteDistribution.map((t, i) => (
                    <div key={t.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${siteColors[i % siteColors.length]}`} />
                        <span className="text-slate-600">{t.name}</span>
                      </div>
                      <span className="text-slate-800 font-medium">{t.value}例</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* 科室感染分布 */}
        <Card className="col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">科室感染人数分布</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {deptData.length === 0 ? (
              <div className="h-32 flex items-center justify-center text-sm text-slate-400">
                暂无数据
              </div>
            ) : (
              <div className="space-y-2">
                {deptData.map((d) => (
                  <div key={d.dept} className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 w-20 text-right">{d.dept}</span>
                    <div className="flex-1 h-5 bg-slate-100 rounded overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded flex items-center justify-end pr-2"
                        style={{ width: `${(d.count / maxDeptCount) * 100}%` }}
                      >
                        <span className="text-xs text-white font-medium">{d.count}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 预警列表 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium">高风险预警</CardTitle>
            <Badge variant="destructive" className="text-xs">{highRiskAlerts}条</Badge>
          </CardHeader>
          <CardContent className="p-0">
            {highWarnings.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400">暂无高风险预警</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {highWarnings.map((w) => (
                  <div key={w.id} className="px-3 py-2.5 hover:bg-slate-50 cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant={w.level === 'high' ? 'destructive' : 'secondary'} className="text-[10px]">
                          {levelConfig[w.level]?.label || '高风险'}
                        </Badge>
                        <span className="text-sm font-medium text-slate-700 truncate max-w-[120px]">{w.name}</span>
                      </div>
                      <span className="text-xs text-slate-400 flex-shrink-0">{w.detectedAt.slice(5, 16)}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1 ml-14">
                      {w.dept} · {w.pathogen}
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
