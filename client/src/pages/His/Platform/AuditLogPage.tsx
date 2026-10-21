import { useState, useEffect, useCallback } from 'react';
import { FileText, Search, UserRound, Clock, Trash2, RefreshCw, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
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
import {
  listAuditLogs,
  clearAuditLogs,
} from '@client/src/api/his';
import type { HisAuditLog } from '@shared/api.interface';

const PAGE_SIZE = 10;

export default function AuditLogPage() {
  const [logs, setLogs] = useState<HisAuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [resetOpen, setResetOpen] = useState(false);

  const fetchLogs = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const res = await listAuditLogs({ page: p, pageSize: PAGE_SIZE });
      setLogs(res.items);
      setTotal(res.total);
      setPage(res.page);
    } catch (err) {
      toast.error('加载审计日志失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLogs(1);
  }, [fetchLogs]);

  const filtered = logs.filter((log) => {
    if (searchText && !log.username?.includes(searchText) && !log.detail?.includes(searchText)) return false;
    if (moduleFilter && log.module !== moduleFilter) return false;
    if (actionFilter && log.action !== actionFilter) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleReset = async () => {
    try {
      await clearAuditLogs();
      toast.success('审计日志已清空');
      setResetOpen(false);
      void fetchLogs(1);
    } catch (err) {
      toast.error('清空失败');
    }
  };

  const handleClearFilters = () => {
    setSearchText('');
    setModuleFilter('');
    setActionFilter('');
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">操作审计日志</h1>
          <p className="text-sm text-slate-500 mt-1">记录所有用户的系统操作行为，共 {total} 条</p>
        </div>
        <Button
          variant="destructive"
          onClick={() => setResetOpen(true)}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          清空日志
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
                  <SelectItem value="inpatient">住院管理</SelectItem>
                  <SelectItem value="nursing">护理系统</SelectItem>
                  <SelectItem value="pharmacy">药房系统</SelectItem>
                  <SelectItem value="fee">收费系统</SelectItem>
                  <SelectItem value="system">系统管理</SelectItem>
                  <SelectItem value="emr">电子病历</SelectItem>
                  <SelectItem value="exam">检验系统</SelectItem>
                  <SelectItem value="outpatient">门诊系统</SelectItem>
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
                  <SelectItem value="admit">入院登记</SelectItem>
                  <SelectItem value="execute">医嘱执行</SelectItem>
                  <SelectItem value="dispense">药品出库</SelectItem>
                  <SelectItem value="charge">门诊收费</SelectItem>
                  <SelectItem value="login">用户登录</SelectItem>
                  <SelectItem value="update">修改</SelectItem>
                  <SelectItem value="create">创建</SelectItem>
                  <SelectItem value="delete">删除</SelectItem>
                </SelectContent>
              </Select>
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
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-slate-400 py-12 text-sm">
                      <Loader2 className="w-5 h-5 mx-auto animate-spin" />
                      <div className="mt-2">加载中...</div>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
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
                          {formatDate(log.createdAt)}
                        </div>
                      </TableCell>
                       <TableCell>
                         <div className="flex items-center gap-1.5">
                           <UserRound className="w-3.5 h-3.5 text-slate-400" />
                           <span className="text-slate-700 font-medium">{log.username || '-'}</span>
                         </div>
                       </TableCell>
                      <TableCell className="text-slate-600">{log.module}</TableCell>
                      <TableCell className="text-slate-600">{log.action}</TableCell>
                      <TableCell className="text-slate-500 font-mono text-xs">{log.ip || '-'}</TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-700">
                          成功
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-600 max-w-[240px] truncate" title={log.detail}>
                        {log.detail || '-'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {total > 0 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <div className="text-sm text-slate-500">
                共 {total} 条，第 {page} / {totalPages} 页
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || loading}
                  onClick={() => void fetchLogs(page - 1)}
                >
                  <ChevronLeft className="w-4 h-4" />
                  上一页
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages || loading}
                  onClick={() => void fetchLogs(page + 1)}
                >
                  下一页
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认清空</DialogTitle>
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
