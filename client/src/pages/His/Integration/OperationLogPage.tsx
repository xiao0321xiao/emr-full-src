import { useState, useEffect } from 'react';
import { FileText, Search, Clock, UserRound, Monitor, Download, Trash2 } from 'lucide-react';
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

const DEFAULT_LOGS: OperationLog[] = [
  { id: '1', time: '2026-10-21 10:32:15', user: '张医生', module: '住院管理', action: '入院登记', ip: '192.168.1.101', method: 'POST', path: '/api/his/inpatient/admission', duration: 120, status: 'success' },
  { id: '2', time: '2026-10-21 10:31:42', user: '王护士', module: '护理系统', action: '医嘱执行', ip: '192.168.1.105', method: 'PUT', path: '/api/his/nurse/execute', duration: 85, status: 'success' },
  { id: '3', time: '2026-10-21 10:30:03', user: '李药师', module: '药房系统', action: '药品出库', ip: '192.168.1.108', method: 'POST', path: '/api/his/pharmacy/dispense', duration: 200, status: 'success' },
  { id: '4', time: '2026-10-21 10:28:18', user: '赵收费', module: '收费系统', action: '门诊收费', ip: '192.168.1.110', method: 'POST', path: '/api/his/cashier/outpatient', duration: 150, status: 'success' },
  { id: '5', time: '2026-10-21 10:25:47', user: 'admin', module: '系统管理', action: '用户登录', ip: '10.0.0.1', method: 'POST', path: '/api/auth/login', duration: 45, status: 'success' },
  { id: '6', time: '2026-10-21 10:22:12', user: '未知用户', module: '系统管理', action: '用户登录', ip: '203.0.113.45', method: 'POST', path: '/api/auth/login', duration: 30, status: 'failed' },
  { id: '7', time: '2026-10-21 10:18:55', user: '陈主任', module: '电子病历', action: '病历修改', ip: '192.168.1.102', method: 'PUT', path: '/api/emr/inpatient/update', duration: 320, status: 'success' },
  { id: '8', time: '2026-10-21 10:15:33', user: '刘检验', module: '检验系统', action: '报告发布', ip: '192.168.1.115', method: 'POST', path: '/api/exam/lab/report', duration: 180, status: 'success' },
  { id: '9', time: '2026-10-21 10:10:22', user: '孙医生', module: '门诊系统', action: '处方开具', ip: '192.168.1.120', method: 'POST', path: '/api/outpatient/prescription', duration: 95, status: 'success' },
  { id: '10', time: '2026-10-21 10:05:18', user: 'admin', module: '系统管理', action: '字典更新', ip: '10.0.0.1', method: 'PUT', path: '/api/system/dict', duration: 60, status: 'success' },
  { id: '11', time: '2026-10-21 10:00:45', user: '周护士', module: '护理系统', action: '体温录入', ip: '192.168.1.106', method: 'POST', path: '/api/nurse/vital-signs', duration: 40, status: 'success' },
  { id: '12', time: '2026-10-21 09:55:30', user: '吴医生', module: '住院管理', action: '医嘱开立', ip: '192.168.1.103', method: 'POST', path: '/api/doctor/orders', duration: 110, status: 'success' },
  { id: '13', time: '2026-10-21 09:50:12', user: '系统', module: '定时任务', action: '数据备份', ip: '127.0.0.1', method: '-', path: '/cron/backup', duration: 5000, status: 'success' },
  { id: '14', time: '2026-10-21 09:45:28', user: '郑技师', module: '医技检查', action: '影像上传', ip: '192.168.1.118', method: 'POST', path: '/api/exam/radiology/upload', duration: 1200, status: 'success' },
  { id: '15', time: '2026-10-21 09:40:05', user: '钱药师', module: '药房系统', action: '库存盘点', ip: '192.168.1.109', method: 'GET', path: '/api/pharmacy/stocktake', duration: 800, status: 'success' },
];

const methodColors: Record<string, string> = {
  GET: 'bg-green-100 text-green-700',
  POST: 'bg-blue-100 text-blue-700',
  PUT: 'bg-amber-100 text-amber-700',
  DELETE: 'bg-red-100 text-red-700',
  '-': 'bg-slate-100 text-slate-500',
};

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
  return JSON.parse(JSON.stringify(DEFAULT_LOGS));
}

export default function OperationLogPage() {
  const [logs, setLogs] = useState<OperationLog[]>([]);
  const [searchText, setSearchText] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [clearOpen, setClearOpen] = useState(false);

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
      const dataStr = JSON.stringify(filtered, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const timestamp = new Date().toISOString().slice(0, 10);
      a.download = `operation-logs-${timestamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`已导出 ${filtered.length} 条日志`);
    } catch {
      toast.error('导出失败');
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
          <Button variant="outline">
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
    </div>
  );
}
