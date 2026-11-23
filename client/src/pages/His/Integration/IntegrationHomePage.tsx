import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  FileText,
  CreditCard,
  ShieldCheck,
  ChevronRight,
  AlertCircle,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { getIntegrationHealth, getSystemMetrics, listIntegrationRoutes, type HisIntegrationRoute } from '@client/src/api/his';
import type { HisSystemMetrics } from '@shared/api.interface';

const integrationModules = [
  {
    icon: Activity,
    title: '接口文档',
    desc: '后端真实注册路由清单与健康检查',
    path: '/his/integration/api-doc',
    color: 'text-blue-600 bg-blue-50',
  },
  {
    icon: FileText,
    title: '操作日志',
    desc: '读取后端系统日志与运行监控',
    path: '/his/integration/operation-log',
    color: 'text-purple-600 bg-purple-50',
  },
  {
    icon: CreditCard,
    title: '医保结算',
    desc: '医保结算记录与药品目录查询',
    path: '/his/integration/insurance',
    color: 'text-green-600 bg-green-50',
  },
];

const groupLabels: Record<string, string> = {
  inpatients: '住院管理',
  patients: '患者档案',
  orders: '医嘱管理',
  'vital-signs': '生命体征',
  'nursing-records': '护理记录',
  'progress-notes': '病程记录',
  dispenses: '发药记录',
  'drug-inventory': '药品库存',
  'exam-items': '检查项目',
  'exam-requests': '检查申请',
  'fee-records': '收费记录',
  deposits: '预交金',
  insurance: '医保结算',
  'clinic-records': '门诊病历',
  schedules: '排班管理',
  prescriptions: '处方管理',
  'surgery-requests': '手术申请',
  'blood-requests': '用血申请',
  consultations: '会诊管理',
  'document-records': '文书记录',
  email: '邮件服务',
  ops: '运维监控',
  statistics: '统计报表',
  integration: '集成运维',
  users: '用户管理',
  auth: '身份认证',
  dict: '数据字典',
  qc: '质控管理',
  admin: '系统管理',
};

function groupOf(route: HisIntegrationRoute) {
  return route.path.split('/').filter(Boolean)[2] || 'root';
}

export default function IntegrationHomePage() {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState<HisIntegrationRoute[]>([]);
  const [metrics, setMetrics] = useState<HisSystemMetrics | null>(null);
  const [health, setHealth] = useState<{ ok: boolean; latency: number } | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const start = performance.now();
    const results = await Promise.allSettled([listIntegrationRoutes(), getSystemMetrics(), getIntegrationHealth()]);
    if (results[0].status === 'fulfilled') setRoutes(results[0].value.items || []);
    if (results[1].status === 'fulfilled') setMetrics(results[1].value);
    if (results[2].status === 'fulfilled') {
      setHealth({ ok: results[2].value.status === 'ok', latency: Math.round(performance.now() - start) });
    } else {
      setHealth({ ok: false, latency: Math.round(performance.now() - start) });
    }
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const groups = useMemo(() => {
    const map = new Map<string, { total: number; get: number; write: number }>();
    for (const route of routes) {
      const group = groupOf(route);
      const item = map.get(group) || { total: 0, get: 0, write: 0 };
      item.total += 1;
      if (route.method === 'GET') item.get += 1;
      else item.write += 1;
      map.set(group, item);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].total - a[1].total);
  }, [routes]);

  const getCount = routes.filter((route) => route.method === 'GET').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">接口运维</h1>
          <p className="text-sm text-slate-500 mt-1">后端实际注册接口、系统指标与集成入口</p>
        </div>
        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          刷新
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{routes.length}</div>
                <div className="text-xs text-slate-500 mt-0.5">实际注册接口</div>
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
                <div className="text-2xl font-bold text-green-600">{getCount}</div>
                <div className="text-xs text-slate-500 mt-0.5">查询接口</div>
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
                <div className={`text-2xl font-bold ${health?.ok ? 'text-green-600' : 'text-red-500'}`}>
                  {health === null ? '—' : health.ok ? '正常' : '异常'}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  后端健康检查{health ? ` · ${health.latency}ms` : ''}
                </div>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${health?.ok ? 'bg-green-50' : 'bg-amber-50'}`}>
                {health?.ok ? (
                  <ShieldCheck className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{metrics ? metrics.totalRequests.toLocaleString() : '—'}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  累计请求 · 错误率 {metrics ? `${metrics.errorRate.toFixed(2)}%` : '—'}
                </div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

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

      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" />
            接口模块分布
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('/his/integration/api-doc')}>
            查看接口文档
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent className="pt-0">
          {loading ? (
            <div className="py-10 text-center text-sm text-slate-400">正在读取后端接口注册信息…</div>
          ) : groups.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">后端暂未返回接口清单</div>
          ) : (
            <div className="space-y-2">
              {groups.slice(0, 12).map(([group, stat]) => (
                <div
                  key={group}
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors"
                >
                  <div>
                    <div className="font-medium text-sm text-slate-800">{groupLabels[group] || group}</div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">/api/his/{group}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">查询 {stat.get} · 写入 {stat.write}</span>
                    <Badge className="bg-slate-100 text-slate-600">已注册 {stat.total} 条</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => navigate('/his/integration/api-doc')}>
          <Activity className="w-4 h-4 mr-2" />
          接口文档
        </Button>
        <Button variant="outline" onClick={() => navigate('/his/integration/operation-log')}>
          <FileText className="w-4 h-4 mr-2" />
          操作日志
        </Button>
        <Button variant="outline" onClick={() => navigate('/his/integration/insurance')}>
          <CreditCard className="w-4 h-4 mr-2" />
          医保结算
        </Button>
      </div>
    </div>
  );
}
