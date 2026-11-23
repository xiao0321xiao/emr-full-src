import { useEffect, useMemo, useState } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { FileText, Search, Clock, Download, Trash2, Server, Cpu, HardDrive, Users, Activity, Database, Timer, AlertTriangle } from 'lucide-react';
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
import { clearSystemLogs, getSystemMetrics, listSystemLogs } from '@client/src/api/his';
import type { HisSystemLog, HisSystemMetrics } from '@shared/api.interface';

const levelStyles: Record<HisSystemLog['level'], { label: string; className: string }> = {
  info: { label: '信息', className: 'bg-blue-100 text-blue-700' },
  warn: { label: '警告', className: 'bg-amber-100 text-amber-700' },
  error: { label: '错误', className: 'bg-red-100 text-red-700' },
  debug: { label: '调试', className: 'bg-slate-100 text-slate-600' },
};

function formatTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('zh-CN', { hour12: false });
}

export default function OperationLogPage() {
  const [logs, setLogs] = useState<HisSystemLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchText, setSearchText] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [clearOpen, setClearOpen] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [monitorOpen, setMonitorOpen] = useState(false);
  const [metrics, setMetrics] = useState<HisSystemMetrics | null>(null);
  const [metricsLoading, setMetricsLoading] = useState(false);

  const loadLogs = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await listSystemLogs({ page: 1, pageSize: 2000 });
      setLogs(data.items || []);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : '系统日志加载失败');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLogs();
  }, []);

  const modules = useMemo(() => Array.from(new Set(logs.map((log) => log.module))), [logs]);

  const filtered = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    return logs.filter((log) => {
      if (moduleFilter && log.module !== moduleFilter) return false;
      if (levelFilter && log.level !== levelFilter) return false;
      if (!keyword) return true;
      return (
        log.module.toLowerCase().includes(keyword) ||
        log.message.toLowerCase().includes(keyword) ||
        (log.detail || '').toLowerCase().includes(keyword)
      );
    });
  }, [logs, searchText, moduleFilter, levelFilter]);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayCount = logs.filter((log) => new Date(log.createdAt).getTime() >= todayStart.getTime()).length;
  const errorCount = logs.filter((log) => log.level === 'error').length;

  const handleExport = () => {
    const headers = ['时间', '级别', '模块', '消息', '详情'];
    const rows = filtered.map((log) => [
      formatTime(log.createdAt),
      levelStyles[log.level]?.label || log.level,
      log.module,
      log.message,
      log.detail || '',
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${filtered.length} 条日志`);
  };

  const openMonitor = async () => {
    setMonitorOpen(true);
    setMetricsLoading(true);
    try {
      setMetrics(await getSystemMetrics());
    } catch {
      toast.error('获取监控数据失败');
    } finally {
      setMetricsLoading(false);
    }
  };

  const handleClear = async () => {
    if (clearing) return;
    setClearing(true);
    try {
      const result = await clearSystemLogs();
      toast.success(`已清空 ${result.cleared} 条系统日志`);
      setClearOpen(false);
      await loadLogs();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '清空日志失败');
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">接口运维日志</h1>
          <p className="text-sm text-slate-500 mt-1">读取后端运行日志与系统监控指标</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={openMonitor}>
            <Server className="w-4 h-4 mr-2" />
            系统监控
          </Button>
          <Button variant="outline" onClick={handleExport} disabled={filtered.length === 0}>
            <Download className="w-4 h-4 mr-2" />
            导出日志
          </Button>
          <Button variant="destructive" onClick={() => setClearOpen(true)} disabled={logs.length === 0}>
            <Trash2 className="w-4 h-4 mr-2" />
            清空日志
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">今日日志</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{todayCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">错误日志</div>
            <div className="text-2xl font-bold text-red-500 mt-1">{errorCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">涉及模块</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{modules.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">日志总数</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{logs.length}</div>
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
                placeholder="搜索模块 / 消息 / 详情..."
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
                  {modules.map((module) => (
                    <SelectItem key={module} value={module}>{module}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-32">
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部级别" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部级别</SelectItem>
                  <SelectItem value="info">信息</SelectItem>
                  <SelectItem value="warn">警告</SelectItem>
                  <SelectItem value="error">错误</SelectItem>
                  <SelectItem value="debug">调试</SelectItem>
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
            系统运行日志
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {loading ? (
            <ListLoader />
          ) : loadError ? (
            <div className="py-12 text-center text-sm text-red-500">
              {loadError}
              <Button variant="outline" size="sm" className="ml-3" onClick={() => void loadLogs()}>
                重试
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>时间</TableHead>
                    <TableHead>级别</TableHead>
                    <TableHead>模块</TableHead>
                    <TableHead>消息</TableHead>
                    <TableHead>详情</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-slate-400 py-12 text-sm">
                        <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        暂无系统日志
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((log) => {
                      const style = levelStyles[log.level] || levelStyles.info;
                      return (
                        <TableRow key={log.id}>
                          <TableCell className="text-slate-600 text-xs whitespace-nowrap">{formatTime(log.createdAt)}</TableCell>
                          <TableCell>
                            <Badge className={`${style.className} text-xs`}>{style.label}</Badge>
                          </TableCell>
                          <TableCell className="text-slate-600">{log.module}</TableCell>
                          <TableCell className="text-slate-700 max-w-[320px] break-words">{log.message}</TableCell>
                          <TableCell className="text-slate-500 text-xs max-w-[360px] break-words">{log.detail || '—'}</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={clearOpen} onOpenChange={setClearOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              确认清空系统日志
            </DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm text-slate-600">
            将清空后端内存中的 {logs.length} 条系统日志，此操作不可恢复。
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClearOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={() => void handleClear()} disabled={clearing}>
              {clearing ? '清空中…' : '确认清空'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
