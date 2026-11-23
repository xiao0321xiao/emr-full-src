import { useState, useEffect } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { FileText, Search, Clock, UserRound, Monitor, Download, Trash2, Server, Cpu, HardDrive, Users, Activity, Database, Timer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import { toast } from 'sonner';
import { getSystemMetrics } from '@client/src/api/his';
import type { HisSystemMetrics } from '@shared/api.interface';

interface OperationLog {
  id: string;
  time: string;
  user: string;
  module: string;
  action: string;
  ip: string;
  method: string;
  path: string;
  duration: number;
  status: 'success' | 'failed';
}

const STORAGE_KEY = 'his_operation_logs';

function loadLogs(): OperationLog[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as OperationLog[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

const methodColors: Record<string, string> = {
  GET: 'bg-green-100 text-green-700',
  POST: 'bg-blue-100 text-blue-700',
  PUT: 'bg-amber-100 text-amber-700',
  DELETE: 'bg-red-100 text-red-700',
  '-': 'bg-slate-100 text-slate-500',
};

export default function OperationLogPage() {
  const [logs, setLogs] = useState<OperationLog[]>([]);
  const [searchText, setSearchText] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [clearOpen, setClearOpen] = useState(false);
  const [monitorOpen, setMonitorOpen] = useState(false);
  const [metrics, setMetrics] = useState<HisSystemMetrics | null>(null);
  const [metricsLoading, setMetricsLoading] = useState(false);

  useEffect(() => {
    setLogs(loadLogs());
  }, []);

  const saveLogs = (items: OperationLog[]) => {
    setLogs(items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  };

  const modules = Array.from(new Set(logs.map((l) => l.module)));

  const filtered = logs.filter((log) => {
    if (searchText && !log.user.includes(searchText) && !log.action.includes(searchText) && !log.path.includes(searchText)) return false;
    if (moduleFilter && log.module !== moduleFilter) return false;
    if (statusFilter && log.status !== statusFilter) return false;
    return true;
  });

  const successCount = logs.filter((l) => l.status === 'success').length;
  const failedCount = logs.filter((l) => l.status === 'failed').length;
  const avgDuration = logs.length > 0
    ? Math.round(logs.reduce((sum, l) => sum + l.duration, 0) / logs.length)
    : 0;
  const successRate = logs.length > 0
    ? ((successCount / logs.length) * 100).toFixed(1)
    : '0.0';

  const handleExport = () => {
    try {
      const headers = ['时间', '用户', '模块', '操作', '方法', '接口路径', 'IP地址', '耗时(ms)', '状态'];
      const rows = filtered.map((log) => [
        log.time,
        log.user,
        log.module,
        log.action,
        log.method,
        log.path,
        log.ip,
        String(log.duration),
        log.status === 'success' ? '成功' : '失败',
      ]);
      const csvContent = [headers, ...rows]
        .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
        .join('\n');
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const timestamp = new Date().toISOString().slice(0, 10);
      a.download = `operation-logs-${timestamp}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`已导出 ${filtered.length} 条日志`);
    } catch {
      // 错误已由 exportA4PagedImages 统一 toast
    }
  };

  const openMonitor = async () => {
    setMonitorOpen(true);
    setMetricsLoading(true);
    try {
      const data = await getSystemMetrics();
      setMetrics(data);
    } catch {
      toast.error('获取监控数据失败');
    } finally {
      setMetricsLoading(false);
    }
  };

  const handleClear = () => {
    saveLogs([]);
    toast.success('日志已清空');
    setClearOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">接口运维日志</h1>
          <p className="text-sm text-slate-500 mt-1">系统接口调用日志与运行监控</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={openMonitor}>
             <Monitor className="w-4 h-4 mr-2" />
             系统监控
           </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            导出日志
          </Button>
          <Button
            variant="destructive"
            onClick={() => setClearOpen(true)}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            清空日志
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">今日调用量</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{logs.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">成功率</div>
            <div className="text-2xl font-bold text-green-600 mt-1">{successRate}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">失败数</div>
            <div className="text-2xl font-bold text-red-500 mt-1">{failedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">平均响应时间</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              {avgDuration < 1000 ? `${avgDuration}ms` : `${(avgDuration / 1000).toFixed(1)}s`}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="搜索用户/操作/接口路径..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <div className="w-40">
              <Select value={moduleFilter} onValueChange={setModuleFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部模块" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部模块</SelectItem>
                  {modules.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-32">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  <SelectItem value="success">成功</SelectItem>
                  <SelectItem value="failed">失败</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            调用日志
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>时间</TableHead>
                  <TableHead>用户</TableHead>
                  <TableHead>模块</TableHead>
                  <TableHead>操作</TableHead>
                  <TableHead>方法</TableHead>
                  <TableHead>接口路径</TableHead>
                  <TableHead>IP地址</TableHead>
                  <TableHead>耗时</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-slate-400 py-12 text-sm">
                      <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                      暂无接口调用日志
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-slate-600 text-xs whitespace-nowrap">{log.time}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <UserRound className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-slate-700">{log.user}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-600">{log.module}</TableCell>
                      <TableCell className="text-slate-600">{log.action}</TableCell>
                      <TableCell>
                        <Badge className={`${methodColors[log.method] || 'bg-slate-100 text-slate-500'} text-xs`}>
                          {log.method}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          {log.path}
                        </code>
                      </TableCell>
                      <TableCell className="text-slate-500 font-mono text-xs">{log.ip}</TableCell>
                      <TableCell className="text-slate-600 text-xs">
                        {log.duration < 1000 ? `${log.duration}ms` : `${(log.duration / 1000).toFixed(1)}s`}
                      </TableCell>
                      <TableCell>
                        <Badge className={log.status === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                          {log.status === 'success' ? '成功' : '失败'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 清空确认对话框 */}
      <Dialog open={clearOpen} onOpenChange={setClearOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认清空</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm text-slate-600">
            确定要清空所有接口运维日志吗？此操作不可恢复。
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClearOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleClear}>
              确认清空
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 系统监控弹窗 */}
      <Dialog open={monitorOpen} onOpenChange={setMonitorOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Server className="w-5 h-5 text-blue-600" />
              系统运行监控
            </DialogTitle>
          </DialogHeader>
          {metricsLoading ? (
            <ListLoader />
          ) : metrics ? (
            <div className="grid grid-cols-2 gap-3 py-2">
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                  <Cpu className="w-4 h-4" />
                  CPU 使用率
                </div>
                <div className="text-xl font-bold text-slate-800">{metrics.cpuUsage.toFixed(1)}%</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                  <Activity className="w-4 h-4" />
                  内存使用率
                </div>
                <div className="text-xl font-bold text-slate-800">{metrics.memoryUsage.toFixed(1)}%</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                  <HardDrive className="w-4 h-4" />
                  磁盘使用率
                </div>
                <div className="text-xl font-bold text-slate-800">{metrics.diskUsage.toFixed(1)}%</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                  <Users className="w-4 h-4" />
                  活跃用户
                </div>
                <div className="text-xl font-bold text-slate-800">{metrics.activeUsers}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                  <Timer className="w-4 h-4" />
                  平均响应时间
                </div>
                <div className="text-xl font-bold text-slate-800">{metrics.avgResponseTime.toFixed(0)}ms</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                  <Database className="w-4 h-4" />
                  数据库连接
                </div>
                <div className="text-xl font-bold text-slate-800">{metrics.dbConnections}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-slate-500 text-sm">总请求数 / 错误率</div>
                    <div className="text-xl font-bold text-slate-800 mt-1">
                      {metrics.totalRequests} <span className="text-sm font-normal text-red-500 ml-2">错误率 {metrics.errorRate.toFixed(2)}%</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-500 text-sm">运行时长</div>
                    <div className="text-xl font-bold text-green-600 mt-1">
                      {Math.floor(metrics.uptimeSeconds / 3600)}h {Math.floor((metrics.uptimeSeconds % 3600) / 60)}m
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setMonitorOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
