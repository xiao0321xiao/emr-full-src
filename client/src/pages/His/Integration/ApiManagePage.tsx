import { useState, useEffect, useCallback } from 'react';
import { Copy, CheckCircle, XCircle, Play, Globe, Server } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@client/src/components/ui/tabs';
import { Badge } from '@client/src/components/ui/badge';
import { toast } from 'sonner';

type ApiItem = {
  id: string;
  method: 'GET' | 'POST' | 'DELETE';
  path: string;
  name: string;
  category: string;
  body?: Record<string, unknown>;
  sync?: boolean;
};

const apiList: ApiItem[] = [
  { id: 'icd', method: 'POST', path: '/api/icd-search', name: '诊断字典搜索', category: '字典数据', body: { searchText: '胃炎', limit: 10 } },
  { id: 'surgery', method: 'GET', path: '/api/surgery-search', name: '手术字典搜索', category: '字典数据' },
  { id: 'patients', method: 'GET', path: '/api/his/patients', name: '患者列表', category: '患者数据' },
  { id: 'emr-get', method: 'GET', path: '/api/his/emr-docs', name: '电子病历列表', category: '电子病历' },
  { id: 'emr-post', method: 'POST', path: '/api/his/emr-docs', name: '新增电子病历', category: '电子病历', body: { patientId: 'demo', title: '示例病历', content: '示例内容' } },
  { id: 'emr-delete', method: 'DELETE', path: '/api/his/emr-docs/demo_id', name: '删除电子病历', category: '电子病历' },
  { id: 'sync-export', method: 'GET', path: '/api/sync/export-all', name: '导出全量数据', category: '双端同步', sync: true },
  { id: 'sync-import', method: 'POST', path: '/api/sync/import', name: '导入增量数据', category: '双端同步', sync: true, body: { records: [] } },
  { id: 'sync-changes', method: 'GET', path: '/api/sync/changes', name: '变更检查', category: '双端同步', sync: true },
];

const methodColors: Record<string, string> = {
  GET: 'bg-green-100 text-green-700',
  POST: 'bg-blue-100 text-blue-700',
  DELETE: 'bg-red-100 text-red-700',
};

type TestResult = {
  status: 'idle' | 'running' | 'ok' | 'fail';
  statusCode?: number;
  durationMs?: number;
  error?: string;
};

const STORAGE_KEY_ONLINE = 'api_manage_base_url_online';
const STORAGE_KEY_LOCAL = 'api_manage_base_url_local';
const DEFAULT_ONLINE = 'https://4m9azbudyy6c0.doubaoapps.com/app/app_17g2wq2fxk3';
const DEFAULT_LOCAL = 'http://127.0.0.1:3000';
const SYNC_TOKEN = 'sync_emr_2026';

export default function ApiManagePage() {
  const [tab, setTab] = useState<'online' | 'local'>('online');
  const [onlineBaseUrl, setOnlineBaseUrl] = useState<string>(() => {
    try { return localStorage.getItem(STORAGE_KEY_ONLINE) || DEFAULT_ONLINE; } catch { return DEFAULT_ONLINE; }
  });
  const [localBaseUrl, setLocalBaseUrl] = useState<string>(() => {
    try { return localStorage.getItem(STORAGE_KEY_LOCAL) || DEFAULT_LOCAL; } catch { return DEFAULT_LOCAL; }
  });
  const [results, setResults] = useState<Record<string, TestResult>>({});
  const [testingAll, setTestingAll] = useState(false);

  const baseUrl = tab === 'online' ? onlineBaseUrl : localBaseUrl;

  useEffect(() => {
    try {
      if (tab === 'online') localStorage.setItem(STORAGE_KEY_ONLINE, onlineBaseUrl);
      else localStorage.setItem(STORAGE_KEY_LOCAL, localBaseUrl);
    } catch { /* ignore */ }
  }, [tab, onlineBaseUrl, localBaseUrl]);

  const normalizeBase = (url: string) => url.replace(/\/$/, '');

  const testOne = useCallback(async (item: ApiItem, base: string): Promise<TestResult> => {
    const fullUrl = `${normalizeBase(base)}${item.path}`;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (item.sync) headers['x-sync-token'] = SYNC_TOKEN;

    const start = performance.now();
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(fullUrl, {
        method: item.method,
        headers,
        body: item.body ? JSON.stringify(item.body) : undefined,
        signal: controller.signal,
      });
      clearTimeout(timer);
      const duration = Math.round(performance.now() - start);
      return { status: response.ok ? 'ok' : 'fail', statusCode: response.status, durationMs: duration };
    } catch (err) {
      const duration = Math.round(performance.now() - start);
      const message = err instanceof Error ? err.message : '未知错误';
      return { status: 'fail', durationMs: duration, error: message };
    }
  }, []);

  const handleTestSingle = async (item: ApiItem) => {
    setResults((prev) => ({ ...prev, [item.id]: { status: 'running' } }));
    const result = await testOne(item, baseUrl);
    setResults((prev) => ({ ...prev, [item.id]: result }));
  };

  const handleTestAll = async () => {
    if (testingAll) return;
    setTestingAll(true);
    const initial: Record<string, TestResult> = {};
    apiList.forEach((api) => { initial[api.id] = { status: 'running' }; });
    setResults(initial);

    for (const item of apiList) {
      const result = await testOne(item, baseUrl);
      setResults((prev) => ({ ...prev, [item.id]: result }));
    }
    setTestingAll(false);
    const okCount = apiList.filter((a) => results[a.id]?.status === 'ok').length;
    toast.success(`检测完成：${apiList.length} 条接口已全部测试`);
    void okCount;
  };

  const handleCopyUrl = (item: ApiItem) => {
    const fullUrl = `${normalizeBase(baseUrl)}${item.path}`;
    navigator.clipboard.writeText(fullUrl);
    toast.success('已复制接口 URL');
  };

  const grouped = apiList.reduce<Record<string, ApiItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const renderResult = (item: ApiItem) => {
    const r = results[item.id];
    if (!r || r.status === 'idle') return <span className="text-slate-400 text-sm">未检测</span>;
    if (r.status === 'running') return <span className="text-blue-600 text-sm">检测中…</span>;
    if (r.status === 'ok') {
      return (
        <span className="inline-flex items-center gap-1 text-green-600 text-sm">
          <CheckCircle className="w-4 h-4" />
          {r.statusCode} · {r.durationMs}ms
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-red-600 text-sm">
        <XCircle className="w-4 h-4" />
        {r.statusCode ? `${r.statusCode} · ` : ''}不可达
      </span>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">API 接口管理</h1>
          <p className="text-sm text-slate-500 mt-1">线上端 / 本地部署端 接口连通性检测</p>
        </div>
        <Button onClick={handleTestAll} disabled={testingAll}>
          <Play className="w-4 h-4 mr-2" />
          {testingAll ? '检测中…' : '全部检测'}
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Base URL 配置
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={(v) => setTab(v as 'online' | 'local')}>
            <TabsList className="mb-4">
              <TabsTrigger value="online" className="flex items-center gap-2">
                <Globe className="w-4 h-4" />线上端
              </TabsTrigger>
              <TabsTrigger value="local" className="flex items-center gap-2">
                <Server className="w-4 h-4" />本地部署端
              </TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2">
              <Input
                value={baseUrl}
                onChange={(e) => tab === 'online' ? setOnlineBaseUrl(e.target.value) : setLocalBaseUrl(e.target.value)}
                placeholder="https://example.com"
                className="font-mono text-sm"
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              修改后自动保存在本地；sync 类接口自动携带 <code className="bg-slate-100 px-1 rounded">x-sync-token: sync_emr_2026</code>
            </p>
          </Tabs>
        </CardContent>
      </Card>

      {Object.entries(grouped).map(([category, items]) => (
        <Card key={category}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Badge variant="outline" className="font-normal">{category}</Badge>
              <span className="text-slate-500 text-xs font-normal">{items.length} 条接口</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-slate-100">
              {items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold ${methodColors[item.method]}`}>
                      {item.method}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">{item.name}</div>
                      <div className="text-xs font-mono text-slate-500 truncate">
                        {normalizeBase(baseUrl)}{item.path}
                      </div>
                    </div>
                    {item.sync && (
                      <Badge variant="secondary" className="text-xs">sync</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="w-32 text-right">
                      {renderResult(item)}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleCopyUrl(item)} title="复制完整 URL">
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button size="sm" onClick={() => handleTestSingle(item)} disabled={results[item.id]?.status === 'running'}>
                      检测
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
