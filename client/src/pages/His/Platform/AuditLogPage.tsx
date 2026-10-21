import { useState, useEffect } from 'react';
import { FileText, Search, UserRound, Clock, Trash2, RefreshCw } from 'lucide-react';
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

interface AuditLogItem {
  id: string;
  time: string;
  operator: string;
  module: string;
  action: string;
  ip: string;
  result: 'success' | 'failed';
  detail: string;
}

const STORAGE_KEY = 'his_audit_logs';

const MODULE_OPTIONS = [
  '住院管理', '护理系统', '药房系统', '收费系统',
  '系统管理', '电子病历', '检验系统', '门诊系统',
];

const ACTION_OPTIONS = [
  '入院登记', '医嘱执行', '药品出库', '门诊收费',
  '用户登录', '病历修改', '报告发布', '处方开具',
  '字典更新', '用户管理', '系统配置',
];

const RESULT_OPTIONS = ['success', 'failed'];

function loadLogs(): AuditLogItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as AuditLogItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [searchText, setSearchText] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [resultFilter, setResultFilter] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    setLogs(loadLogs());
  }, []);

  const saveLogs = (items: AuditLogItem[]) => {
    setLogs(items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  };

  const filtered = logs.filter((log) => {
    if (searchText && !log.operator.includes(searchText) && !log.detail.includes(searchText)) return false;
    if (moduleFilter && log.module !== moduleFilter) return false;
    if (actionFilter && log.action !== actionFilter) return false;
    if (resultFilter && log.result !== resultFilter) return false;
    if (startTime && log.time < startTime) return false;
    if (endTime && log.time > endTime + ' 23:59:59') return false;
    return true;
  });

  const handleReset = () => {
    saveLogs([]);
    toast.success('审计日志已清空');
    setResetOpen(false);
  };

  const handleClearFilters = () => {
    setSearchText('');
    setModuleFilter('');
    setActionFilter('');
    setResultFilter('');
    setStartTime('');
    setEndTime('');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">操作审计日志</h1>
          <p className="text-sm text-slate-500 mt-1">记录所有用户的系统操作行为，共 {filtered.length} 条</p>
        </div>
        <Button
          variant="destructive"
          onClick={() => setResetOpen(true)}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          重置日志
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm text-slate-600 mb-1 block">关键词</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  className="pl-9"
                  placeholder="搜索用户名/操作详情"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </div>
            </div>
            <div className="w-40">
              <label className="text-sm text-slate-600 mb-1 block">模块</label>
              <Select value={moduleFilter} onValueChange={setModuleFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部模块" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部模块</SelectItem>
                  {MODULE_OPTIONS.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <label className="text-sm text-slate-600 mb-1 block">操作类型</label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部操作" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部操作</SelectItem>
                  {ACTION_OPTIONS.map((a) => (
                    <SelectItem key={a} value={a}>{a}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
             <div className="w-32">
               <label className="text-sm text-slate-600 mb-1 block">结果</label>
               <Select value={resultFilter} onValueChange={setResultFilter}>
                 <SelectTrigger>
                   <SelectValue placeholder="全部结果" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="">全部结果</SelectItem>
                   <SelectItem value="success">成功</SelectItem>
                   <SelectItem value="failed">失败</SelectItem>
                 </SelectContent>
               </Select>
             </div>
             <div className="w-44">
               <label className="text-sm text-slate-600 mb-1 block">开始时间</label>
               <Input
                 type="date"
                 value={startTime}
                 onChange={(e) => setStartTime(e.target.value)}
               />
             </div>
             <div className="w-44">
               <label className="text-sm text-slate-600 mb-1 block">结束时间</label>
               <Input
                 type="date"
                 value={endTime}
                 onChange={(e) => setEndTime(e.target.value)}
               />
             </div>
             <Button variant="outline" onClick={handleClearFilters}>
               <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
               重置筛选
             </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            审计日志列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                   <TableHead>操作时间</TableHead>
                   <TableHead>操作人</TableHead>
                  <TableHead>所属模块</TableHead>
                  <TableHead>操作类型</TableHead>
                  <TableHead>IP地址</TableHead>
                  <TableHead>结果</TableHead>
                  <TableHead>操作详情</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-slate-400 py-12 text-sm">
                      <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                      暂无审计日志记录
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-slate-600 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {log.time}
                        </div>
                      </TableCell>
                       <TableCell>
                         <div className="flex items-center gap-1.5">
                           <UserRound className="w-3.5 h-3.5 text-slate-400" />
                           <span className="text-slate-700 font-medium">{log.operator}</span>
                         </div>
                       </TableCell>
                      <TableCell className="text-slate-600">{log.module}</TableCell>
                      <TableCell className="text-slate-600">{log.action}</TableCell>
                      <TableCell className="text-slate-500 font-mono text-xs">{log.ip}</TableCell>
                      <TableCell>
                        <Badge className={log.result === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                          {log.result === 'success' ? '成功' : '失败'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-600 max-w-[240px] truncate" title={log.detail}>
                        {log.detail}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 重置确认对话框 */}
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认重置</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm text-slate-600">
            确定要清空所有审计日志吗？此操作不可恢复。
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleReset}>
              确认清空
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
