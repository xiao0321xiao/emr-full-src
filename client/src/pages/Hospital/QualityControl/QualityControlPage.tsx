import {
  Gauge,
  ClipboardCheck,
  AlertTriangle,
  FileCheck,
  BarChart3,
  TrendingUp,
  ShieldCheck,
  Target,
  Lightbulb,
  BookOpen,
  FileText,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent } from '@client/src/components/ui/card';

interface StatCard {
  label: string;
  value: string;
  unit: string;
  trend?: string;
  trendUp?: boolean;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
}

interface FeatureCard {
  name: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  iconBg: string;
}

const stats: StatCard[] = [
  { label: '质控指标达标率', value: '96.8', unit: '%', trend: '↑ 1.2%', trendUp: true, icon: Target, color: 'bg-purple-500' },
  { label: '病历合格率', value: '94.2', unit: '%', trend: '↑ 0.5%', trendUp: true, icon: ClipboardCheck, color: 'bg-blue-500' },
  { label: '不良事件数', value: '8', unit: '件', trend: '↓ 2件', trendUp: false, icon: AlertTriangle, color: 'bg-amber-500' },
  { label: '本月质控检查', value: '46', unit: '次', trend: '↑ 5次', trendUp: true, icon: FileCheck, color: 'bg-indigo-500' },
];

const features: FeatureCard[] = [
  { name: '质控指标看板', description: '全院医疗质量核心指标监测与分析', icon: Gauge, color: 'text-purple-600', iconBg: 'bg-purple-50' },
  { name: '病历质控抽查', description: '在架/终末病历质量检查与评分', icon: ClipboardCheck, color: 'text-blue-600', iconBg: 'bg-blue-50' },
  { name: '不良事件上报', description: '医疗不良事件上报、分析与追踪', icon: AlertTriangle, color: 'text-amber-600', iconBg: 'bg-amber-50' },
  { name: '质量考核', description: '科室与个人医疗质量考核管理', icon: ShieldCheck, color: 'text-indigo-600', iconBg: 'bg-indigo-50' },
  { name: '持续改进', description: 'PDCA 质量持续改进项目管理', icon: TrendingUp, color: 'text-emerald-600', iconBg: 'bg-emerald-50' },
  { name: '质控报表', description: '质量统计报表、分析报告导出', icon: BarChart3, color: 'text-rose-600', iconBg: 'bg-rose-50' },
];

export default function QualityControlPage() {
  const handleFeatureClick = (name: string) => {
    toast.info(`${name}功能开发中，敬请期待`);
  };

  return (
    <div className="space-y-5">
      {/* 页面标题 */}
      <div className="bg-gradient-to-r from-purple-700 to-blue-700 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center">
            <Gauge size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">医疗质量管理系统</h1>
            <p className="text-sm text-white/70 mt-0.5">Medical Quality Management System</p>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">
                      {stat.value}
                      <span className="text-sm font-normal text-slate-500 ml-1">{stat.unit}</span>
                    </p>
                    {stat.trend && (
                      <p className={`text-xs mt-1 ${stat.trendUp ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {stat.trend}
                      </p>
                    )}
                  </div>
                  <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <Icon size={20} className="text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 功能入口卡片 */}
      <div>
        <h2 className="text-base font-semibold text-slate-800 mb-3">功能入口</h2>
        <div className="grid grid-cols-3 gap-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.name}
                className="cursor-pointer hover:shadow-md transition-shadow border border-slate-200"
                onClick={() => handleFeatureClick(feature.name)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-11 h-11 rounded-lg ${feature.iconBg} flex items-center justify-center flex-shrink-0`}>
                      <Icon size={22} className={feature.color} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">{feature.name}</h3>
                      <p className="text-sm text-slate-500 mt-1">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* 说明 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <Lightbulb size={16} className="text-amber-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-slate-500">
            医疗质量管理系统围绕医院质量与安全管理核心，实现质控指标监测、病历质量控制、不良事件管理及持续改进的全流程闭环。
          </p>
        </div>
      </div>

      {/* 质量目标进度条 */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <FileText size={16} className="text-purple-500" />
              年度质量目标完成情况
            </h3>
            <span className="text-sm text-slate-500">2024 年度</span>
          </div>
          <div className="space-y-3">
            {[
              { name: '病历甲级率', current: 94.2, target: 95, unit: '%' },
              { name: '三日确诊率', current: 97.8, target: 95, unit: '%' },
              { name: '院内感染率', current: 3.2, target: 8, unit: '%', reverse: true },
              { name: '不良事件上报率', current: 98.5, target: 100, unit: '%' },
            ].map((item) => {
              const pct = item.reverse
                ? Math.max(0, ((item.target - item.current) / item.target) * 100 + 50)
                : (item.current / item.target) * 100;
              const isGood = item.reverse ? item.current <= item.target : item.current >= item.target;
              return (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-600">{item.name}</span>
                    <span className="text-slate-800 font-medium">
                      {item.current}{item.unit} <span className="text-slate-400">/ 目标 {item.target}{item.unit}</span>
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isGood ? 'bg-gradient-to-r from-purple-500 to-blue-500' : 'bg-amber-400'}`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
