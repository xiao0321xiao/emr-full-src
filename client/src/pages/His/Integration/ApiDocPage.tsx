import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Copy, Download, RefreshCw, Search, XCircle } from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { toast } from 'sonner';
import { getIntegrationHealth, listIntegrationRoutes, type HisIntegrationRoute } from '@client/src/api/his';

const methodColors: Record<string, string> = {
  GET: 'bg-green-100 text-green-700',
  POST: 'bg-blue-100 text-blue-700',
  PUT: 'bg-amber-100 text-amber-700',
  DELETE: 'bg-red-100 text-red-700',
  PATCH: 'bg-purple-100 text-purple-700',
};

const groupLabels: Record<string, string> = {
  inpatients: '住院管理',
  patients: '患者档案',
  orders: '医嘱管理',
  'vital-signs': '生命体征',
  'nursing-records': '护理记录',
  'progress-notes': '病程记录',
  pharmacy: '药房管理',
  'drug-inventory': '药品库存',
  dispenses: '发药记录',
  exam: '医技检查',
  'exam-items': '检查项目',
  'exam-requests': '检查申请',
  fee: '费用管理',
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
  const parts = route.path.split('/').filter(Boolean);
  return parts[2] || 'root';
}

function pathParamNames(path: string) {
  return Array.from(path.matchAll(/:([A-Za-z0-9_]+)/g)).map((m) => m[1]);
}

export default function ApiDocPage() {
  const [routes, setRoutes] = useState<HisIntegrationRoute[]>([]);
  const [generatedAt, setGeneratedAt] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchText, setSearchText] = useState('');
  const [groupFilter, setGroupFilter] = useState('');
  const [selectedPath, setSelectedPath] = useState('');
  const [health, setHealth] = useState<{ ok: boolean; latency: number; uptimeSeconds?: number } | null>(null);
  const [testing, setTesting] = useState(false);

  const loadRoutes = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await listIntegrationRoutes();
      setRoutes(data.items || []);
      setGeneratedAt(data.generatedAt || '');
      if (!selectedPath && data.items?.length) {
        setSelectedPath(`${data.items[0].method} ${data.items[0].path}`);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : '接口清单加载失败');
    } finally {
      setLoading(false);
    }
  };

  const refreshHealth = async () => {
    setTesting(true);
    const start = performance.now();
    try {
      const data = await getIntegrationHealth();
      setHealth({
        ok: data.status === 'ok',
        latency: Math.round(performance.now() - start),
        uptimeSeconds: data.uptimeSeconds,
      });
    } catch {
      setHealth({ ok: false, latency: Math.round(performance.now() - start) });
    } finally {
      setTesting(false);
    }
  };

  useEffect(() => {
    void loadRoutes();
    void refreshHealth();
  }, []);

  const groups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const route of routes) {
      const group = groupOf(route);
      counts.set(group, (counts.get(group) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [routes]);

  const filtered = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    return routes.filter((route) => {
      if (groupFilter && groupOf(route) !== groupFilter) return false;
      if (!keyword) return true;
      return (
        route.path.toLowerCase().includes(keyword) ||
        route.handler.toLowerCase().includes(keyword) ||
        route.method.toLowerCase().includes(keyword)
      );
    });
  }, [routes, searchText, groupFilter]);

  const selected = useMemo(
    () => routes.find((route) => `${route.method} ${route.path}` === selectedPath) || filtered[0],
    [routes, selectedPath, filtered],
  );

  const getCount = routes.filter((route) => route.method === 'GET').length;
  const writeCount = routes.length - getCount;
  const selectedParams = selected ? pathParamNames(selected.path) : [];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('已复制');
  };

  const handleExport = () => {
    const payload = {
      app: 'HIS API',
      generatedAt,
      total: routes.length,
      items: routes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `his-api-routes-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${routes.length} 条真实接口`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">API 接口文档</h1>
          <p className="text-sm text-slate-500 mt-1">
            由后端 Nest 运行时注册信息生成，共 {routes.length} 个真实接口
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => { void loadRoutes(); void refreshHealth(); }}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading || testing ? 'animate-spin' : ''}`} />
            刷新
          </Button>
          <Button variant="outline" onClick={handleExport} disabled={routes.length === 0}>
            <Download className="w-4 h-4 mr-2" />
            导出 JSON
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">接口总数</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{routes.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">查询接口</div>
            <div className="text-2xl font-bold text-green-600 mt-1">{getCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">写入接口</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{writeCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">后端健康检查</div>
            <div className="flex items-center gap-2 mt-1">
              {health === null ? (
                <span className="text-slate-500 text-sm">检测中…</span>
              ) : health.ok ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="text-xl font-bold text-green-600">正常</span>
                  <span className="text-xs text-slate-400">{health.latency}ms</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-500" />
                  <span className="text-xl font-bold text-red-500">不可达</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {loadError ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-red-500">
            接口清单加载失败：{loadError}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-1 border rounded-lg">
                <div className="p-3 border-b space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      className="pl-9"
                      placeholder="搜索路径 / 方法 / handler..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                    />
                  </div>
                  <select
                    className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-600"
                    value={groupFilter}
                    onChange={(e) => setGroupFilter(e.target.value)}
                  >
                    <option value="">全部模块（{routes.length}）</option>
                    {groups.map(([group, count]) => (
                      <option key={group} value={group}>
                        {groupLabels[group] || group}（{count}）
                      </option>
                    ))}
                  </select>
                </div>
                <div className="max-h-[480px] overflow-y-auto">
                  {loading ? (
                    <div className="py-10 text-center text-sm text-slate-400">正在加载接口清单…</div>
                  ) : filtered.length === 0 ? (
                    <div className="py-10 text-center text-sm text-slate-400">没有匹配的接口</div>
                  ) : (
                    filtered.map((route) => {
                      const key = `${route.method} ${route.path}`;
                      return (
                        <div
                          key={key}
                          className={`px-3 py-2.5 border-b cursor-pointer hover:bg-slate-50 transition-colors ${
                            selected && `${selected.method} ${selected.path}` === key
                              ? 'bg-blue-50 border-l-2 border-l-blue-500'
                              : ''
                          }`}
                          onClick={() => setSelectedPath(key)}
                        >
                          <div className="flex items-center gap-2">
                            <Badge className={`${methodColors[route.method] || 'bg-slate-100 text-slate-600'} text-xs`}>
                              {route.method}
                            </Badge>
                            <span className="text-sm font-medium text-slate-700 truncate">{route.handler}</span>
                          </div>
                          <code className="text-xs text-slate-500 mt-1 block font-mono truncate">
                            {route.path}
                          </code>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="col-span-2 border rounded-lg p-4">
                {selected ? (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2 min-w-0">
                        <Badge className={methodColors[selected.method] || 'bg-slate-100 text-slate-600'}>
                          {selected.method}
                        </Badge>
                        <code className="text-sm font-mono text-slate-700 truncate">{selected.path}</code>
                      </div>
                      <Badge className="bg-slate-100 text-slate-600">
                        {groupLabels[groupOf(selected)] || groupOf(selected)}
                      </Badge>
                    </div>

                    <h3 className="font-semibold text-slate-800 mb-2">{selected.handler}</h3>
                    <p className="text-sm text-slate-500 mb-4">
                      该接口来自后端当前运行实例的真实路由注册信息，非静态文档。完整路径已包含全局
                      <code className="mx-1 px-1 rounded bg-slate-100 font-mono">/api</code>
                      前缀。
                    </p>

                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium text-slate-700">接口地址</h4>
                          <Button size="sm" variant="ghost" onClick={() => handleCopy(selected.path)}>
                            <Copy className="w-3.5 h-3.5 mr-1" />
                            复制
                          </Button>
                        </div>
                        <div className="bg-slate-50 rounded-md p-3 text-sm font-mono text-slate-700 break-all">
                          {selected.method} {selected.path}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-slate-700 mb-2">路径参数</h4>
                        {selectedParams.length === 0 ? (
                          <div className="bg-slate-50 rounded-md p-3 text-sm text-slate-500">
                            无路径参数。查询参数与请求体请以对应业务页面实际调用为准。
                          </div>
                        ) : (
                          <div className="bg-slate-50 rounded-md p-3 space-y-2">
                            {selectedParams.map((name) => (
                              <div key={name} className="flex items-center gap-3 text-sm">
                                <code className="text-blue-600 font-mono">:{name}</code>
                                <span className="text-slate-500">路径占位参数</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-slate-700 mb-2">返回结构</h4>
                        <div className="bg-slate-50 rounded-md p-3 text-sm text-slate-500">
                          返回结构由该 handler 的返回类型决定。可前往
                          <span className="mx-1 text-slate-700">API 接口管理</span>
                          对查询接口做线上端 / 本地端连通性检测。
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-16 text-center text-sm text-slate-400">请选择左侧接口</div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
