import {
  Activity,
  Percent,
  AlertTriangle,
  Bug,
  Pill,
  TrendingDown,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';

const stats = [
  { label: '本月感染例数', value: '86', unit: '例', trend: '+5例', trendUp: true, icon: Bug, color: 'bg-blue-500' },
  { label: '感染率', value: '3.2', unit: '%', trend: '-0.3%', trendUp: false, icon: Percent, color: 'bg-emerald-500' },
  { label: '预警数', value: '23', unit: '条', trend: '+8条', trendUp: true, icon: AlertTriangle, color: 'bg-amber-500' },
  { label: '暴发事件', value: '1', unit: '起', trend: '0', trendUp: true, icon: Activity, color: 'bg-red-500' },
  { label: '抗菌药物使用率', value: '58.6', unit: '%', trend: '-2.1%', trendUp: false, icon: Pill, color: 'bg-purple-500' },
];

const trendData = [
  { month: '5月', rate: 3.8, cases: 95 },
  { month: '6月', rate: 3.6, cases: 88 },
  { month: '7月', rate: 3.9, cases: 92 },
  { month: '8月', rate: 3.5, cases: 85 },
  { month: '9月', rate: 3.5, cases: 89 },
  { month: '10月', rate: 3.2, cases: 86 },
];

const deptData = [
  { dept: 'ICU', count: 18, rate: 12.5 },
  { dept: '呼吸内科', count: 12, count2: 8.2 },
  { dept: '普外科', count: 10, count2: 6.8 },
  { dept: '神经外科', count: 9, count2: 7.5 },
  { dept: '心血管内科', count: 8, count2: 5.2 },
  { dept: '骨科', count: 7, count2: 4.1 },
  { dept: '泌尿外科', count: 6, count2: 4.8 },
  { dept: '妇产科', count: 5, count2: 3.2 },
  { dept: '儿科', count: 5, count2: 3.5 },
  { dept: '肿瘤科', count: 6, count2: 6.1 },
];

const siteDistribution = [
  { name: '手术部位', value: 28, color: 'bg-blue-500' },
  { name: '呼吸道', value: 32, color: 'bg-emerald-500' },
  { name: '泌尿道', value: 18, color: 'bg-amber-500' },
  { name: '血流感染', value: 12, color: 'bg-red-500' },
  { name: '其他', value: 10, color: 'bg-slate-400' },
];

const warnings = [
  { id: 1, patient: '王建国', dept: 'ICU', site: '血流感染', level: 'high', time: '2小时前' },
  { id: 2, patient: '李秀兰', dept: '呼吸内科', site: '肺部感染', level: 'high', time: '3小时前' },
  { id: 3, patient: '张志刚', dept: '神经外科', site: '手术部位感染', level: 'medium', time: '5小时前' },
  { id: 4, patient: '刘美华', dept: '普外科', site: '切口感染', level: 'medium', time: '6小时前' },
  { id: 5, patient: '陈大宝', dept: 'ICU', site: '导管相关感染', level: 'high', time: '8小时前' },
];

export default function InfectionDashboardPage() {
  const maxRate = Math.max(...trendData.map((d) => d.rate));
  const maxDeptCount = Math.max(...deptData.map((d) => d.count));
  const total = siteDistribution.reduce((s, t) => s + t.value, 0);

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
                      {stat.trendUp ? <Activity size={10} /> : <TrendingDown size={10} />}
                      {stat.trend}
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
            <CardTitle className="text-base font-medium">近6个月感染率趋势</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="h-48 relative">
              {/* 网格线 */}
              <div className="absolute inset-0 flex flex-col justify-between">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="border-t border-slate-100" />
                ))}
              </div>
              {/* 折线 */}
              <svg className="w-full h-full" viewBox={`0 0 600 180`} preserveAspectRatio="none">
                <polyline
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2"
                  points={trendData.map((d, i) => `${50 + i * 100},${180 - (d.rate / maxRate) * 160 - 10}`).join(' ')}
                />
                {trendData.map((d, i) => (
                  <circle
                    key={i}
                    cx={50 + i * 100}
                    cy={180 - (d.rate / maxRate) * 160 - 10}
                    r="4"
                    fill="#3b82f6"
                    stroke="#fff"
                    strokeWidth="2"
                  />
                ))}
              </svg>
              {/* X轴标签 */}
              <div className="flex justify-between px-8 text-xs text-slate-500 -mt-2">
                {trendData.map((d) => (
                  <span key={d.month}>{d.month}</span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-6 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 bg-blue-500" />
                <span className="text-slate-600">感染率(%)</span>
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
            <div className="flex items-center justify-center mb-4">
              <div className="relative w-32 h-32 rounded-full"
                style={{
                  background: `conic-gradient(
                    #3b82f6 0% ${(siteDistribution[0].value / total) * 100}%,
                    #10b981 ${(siteDistribution[0].value / total) * 100}% ${((siteDistribution[0].value + siteDistribution[1].value) / total) * 100}%,
                    #f59e0b ${((siteDistribution[0].value + siteDistribution[1].value) / total) * 100}% ${((siteDistribution[0].value + siteDistribution[1].value + siteDistribution[2].value) / total) * 100}%,
                    #ef4444 ${((siteDistribution[0].value + siteDistribution[1].value + siteDistribution[2].value) / total) * 100}% ${((siteDistribution[0].value + siteDistribution[1].value + siteDistribution[2].value + siteDistribution[3].value) / total) * 100}%,
                    #94a3b8 ${((siteDistribution[0].value + siteDistribution[1].value + siteDistribution[2].value + siteDistribution[3].value) / total) * 100}% 100%
                  )`
                }}
              >
                <div className="absolute inset-3 bg-white rounded-full flex items-center justify-center">
                  <span className="text-lg font-bold text-slate-800">86例</span>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              {siteDistribution.map((t) => (
                <div key={t.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${t.color}`} />
                    <span className="text-slate-600">{t.name}</span>
                  </div>
                  <span className="text-slate-800 font-medium">{t.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* 科室感染分布 */}
        <Card className="col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">科室感染人数分布 TOP10</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-2">
              {deptData.map((d) => (
                <div key={d.dept} className="flex items-center gap-3">
                  <span className="text-xs text-slate-500 w-16 text-right">{d.dept}</span>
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
          </CardContent>
        </Card>

        {/* 预警列表 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium">高风险预警</CardTitle>
            <Badge variant="destructive" className="text-xs">5条</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {warnings.map((w) => (
                <div key={w.id} className="px-3 py-2.5 hover:bg-slate-50 cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant={w.level === 'high' ? 'destructive' : 'secondary'} className="text-[10px]">
                        {w.level === 'high' ? '高风险' : '中风险'}
                      </Badge>
                      <span className="text-sm font-medium text-slate-700">{w.patient}</span>
                    </div>
                    <span className="text-xs text-slate-400">{w.time}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 ml-14">
                    {w.dept} · {w.site}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
