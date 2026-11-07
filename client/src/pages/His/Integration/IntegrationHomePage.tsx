import {
  Activity,
  FileText,
  CreditCard,
  ShieldCheck,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { useThrottledNavigate } from '@client/src/hooks/useThrottledNavigate';

const integrationModules = [
  {
    icon: Activity,
    title: '接口状态监控',
    desc: '实时监控各第三方系统接口运行状态',
    path: '/hospital/his/integration/api-doc',
    color: 'text-blue-600 bg-blue-50',
  },
  {
    icon: FileText,
    title: '操作日志',
    desc: '接口调用日志、异常日志、审计追踪',
    path: '/hospital/his/integration/operation-log',
    color: 'text-purple-600 bg-purple-50',
  },
  {
    icon: CreditCard,
    title: '医保结算',
    desc: '医保接口配置、医保结算记录管理',
    path: '/hospital/his/integration/insurance-settle',
    color: 'text-green-600 bg-green-50',
  },
];

const interfaceStatus = [
  { name: '医保结算接口', status: '正常', latency: '120ms', calls: 1256, errors: 0 },
  { name: 'HIS 数据同步接口', status: '正常', latency: '85ms', calls: 3420, errors: 0 },
  { name: 'LIS 检验接口', status: '正常', latency: '200ms', calls: 568, errors: 2 },
  { name: 'PACS 影像接口', status: '正常', latency: '350ms', calls: 234, errors: 1 },
  { name: 'EMR 电子病历接口', status: '告警', latency: '800ms', calls: 890, errors: 5 },
  { name: '体检系统接口', status: '正常', latency: '150ms', calls: 120, errors: 0 },
];

const statusMap: Record<string, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  '正常': { label: '正常', className: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  '告警': { label: '告警', className: 'bg-amber-100 text-amber-700', icon: AlertCircle },
  '异常': { label: '异常', className: 'bg-red-100 text-red-700', icon: XCircle },
};

export default function IntegrationHomePage() {
  const navigate = useThrottledNavigate(300);

  const totalInterfaces = interfaceStatus.length;
  const normalCount = interfaceStatus.filter((i) => i.status === '正常').length;
  const warningCount = interfaceStatus.filter((i) => i.status === '告警').length;
  const totalCalls = interfaceStatus.reduce((sum, i) => sum + i.calls, 0);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">接口运维</h1>
        <p className="text-sm text-slate-500 mt-1">
          系统接口状态监控、日志管理与第三方集成
        </p>
      </div>

      {/* 概览统计 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{totalInterfaces}</div>
                <div className="text-xs text-slate-500 mt-0.5">接口总数</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">{normalCount}</div>
                <div className="text-xs text-slate-500 mt-0.5">正常运行</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-amber-600">{warningCount}</div>
                <div className="text-xs text-slate-500 mt-0.5">告警接口</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{totalCalls.toLocaleString()}</div>
                <div className="text-xs text-slate-500 mt-0.5">今日调用次数</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 功能入口 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" />
            集成运维功能
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {integrationModules.map((mod) => (
              <Card
                key={mod.title}
                className="border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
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
                      <p className="text-sm text-slate-500 mt-1">{mod.desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 接口状态列表 */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" />
            接口实时状态
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('/hospital/his/integration/api-doc')}>
            查看详情
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {interfaceStatus.map((item, idx) => {
              const info = statusMap[item.status];
              const Icon = info.icon;
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${info.className.replace('text-', 'bg-').replace('-700', '-100')}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-sm text-slate-800">{item.name}</div>
                      <div className="text-xs text-slate-500">今日调用 {item.calls} 次 · 平均延迟 {item.latency}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.errors > 0 && (
                      <Badge className="bg-red-50 text-red-600">
                        错误 {item.errors} 次
                      </Badge>
                    )}
                    <Badge className={info.className}>
                      {info.label}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 快速操作 */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => navigate('/hospital/his/integration/api-doc')}>
          <Activity className="w-4 h-4 mr-2" />
          接口监控
        </Button>
        <Button variant="outline" onClick={() => navigate('/hospital/his/integration/operation-log')}>
          <FileText className="w-4 h-4 mr-2" />
          操作日志
        </Button>
        <Button variant="outline" onClick={() => navigate('/hospital/his/integration/insurance-settle')}>
          <CreditCard className="w-4 h-4 mr-2" />
          医保结算
        </Button>
      </div>
    </div>
  );
}
