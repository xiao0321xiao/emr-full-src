import { useState } from 'react';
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

const stats = [
  { label: '今日结算人次', value: '328', unit: '人次', trend: '+12%', trendUp: true, icon: TrendingUp, color: 'bg-blue-500' },
  { label: '今日结算金额', value: '86.5', unit: '万元', trend: '+8.3%', trendUp: true, icon: DollarSign, color: 'bg-emerald-500' },
  { label: '拒付率', value: '2.3', unit: '%', trend: '-0.5%', trendUp: false, icon: AlertCircle, color: 'bg-amber-500' },
  { label: '本月医保收入', value: '2,156', unit: '万元', trend: '+15.2%', trendUp: true, icon: Wallet, color: 'bg-purple-500' },
];

const trendData = [
  { day: '周一', count: 280, amount: 72 },
  { day: '周二', count: 310, amount: 78 },
  { day: '周三', count: 295, amount: 75 },
  { day: '周四', count: 320, amount: 82 },
  { day: '周五', count: 340, amount: 88 },
  { day: '周六', count: 260, amount: 68 },
  { day: '周日', count: 328, amount: 86.5 },
];

const insuranceTypes = [
  { name: '职工医保', value: 45, color: 'bg-blue-500' },
  { name: '居民医保', value: 28, color: 'bg-emerald-500' },
  { name: '新农合', value: 18, color: 'bg-amber-500' },
  { name: '异地医保', value: 9, color: 'bg-purple-500' },
];

const rejectionReasons = [
  { rank: 1, reason: '超限价费用', amount: '12.8万', count: 45 },
  { rank: 2, reason: '目录外药品', amount: '9.6万', count: 38 },
  { rank: 3, reason: '重复收费', amount: '6.2万', count: 28 },
  { rank: 4, reason: '过度检查', amount: '4.8万', count: 22 },
  { rank: 5, reason: '适应症不符', amount: '3.5万', count: 18 },
];

const tasks = [
  { title: '待审核', count: 56, icon: FileCheck, color: 'text-amber-500' },
  { title: '待结算', count: 32, icon: Clock, color: 'text-blue-500' },
  { title: '待申诉', count: 12, icon: MessageSquareWarning, color: 'text-red-500' },
];

export default function InsuranceDashboardPage() {
  const maxCount = Math.max(...trendData.map((d) => d.count));
  const maxAmount = Math.max(...trendData.map((d) => d.amount));
  const totalType = insuranceTypes.reduce((sum, t) => sum + t.value, 0);

  return (
    <div className="space-y-4">
      {/* 统计卡 */}
      <div className="grid grid-cols-4 gap-4">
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

      <div className="grid grid-cols-3 gap-4">
        {/* 结算趋势 */}
        <Card className="col-span-2">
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
            <div className="h-48 flex items-end gap-4 px-2">
              {trendData.map((d) => (
                <div key={d.day} className="flex-1 flex flex-col items-center">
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
          </CardContent>
        </Card>

        {/* 医保类型分布 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">医保类型分布</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="flex items-center justify-center mb-4">
              <div className="relative w-36 h-36 rounded-full flex items-center justify-center"
                style={{
                  background: `conic-gradient(
                    #3b82f6 0% ${(insuranceTypes[0].value / totalType) * 100}%,
                    #10b981 ${(insuranceTypes[0].value / totalType) * 100}% ${((insuranceTypes[0].value + insuranceTypes[1].value) / totalType) * 100}%,
                    #f59e0b ${((insuranceTypes[0].value + insuranceTypes[1].value) / totalType) * 100}% ${((insuranceTypes[0].value + insuranceTypes[1].value + insuranceTypes[2].value) / totalType) * 100}%,
                    #a855f7 ${((insuranceTypes[0].value + insuranceTypes[1].value + insuranceTypes[2].value) / totalType) * 100}% 100%
                  )`
                }}
              >
                <div className="absolute inset-3 bg-white rounded-full flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-xl font-bold text-slate-800">328</p>
                    <p className="text-xs text-slate-500">今日总计</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              {insuranceTypes.map((t) => (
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
        {/* 拒付原因排行 */}
        <Card className="col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">拒付原因排行 TOP5</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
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
