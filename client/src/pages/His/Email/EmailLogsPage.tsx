import { useState, useEffect, useCallback } from 'react';
import {
  MailCheck,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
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
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { listEmailLogs, resendEmailLog } from '@client/src/api/email';
import type { EmailSendLog, EmailLogStatus } from '@shared/api.interface';
import {
  EMAIL_LOG_STATUS_LABELS,
} from '@shared/api.interface';

const PAGE_SIZE = 20;

const DOC_TYPE_OPTIONS = [
  { value: '', label: '全部类型' },
  { value: 'discharge_summary', label: '出院小结' },
  { value: 'lab_report', label: '检验报告' },
  { value: 'radiology_report', label: '放射报告' },
  { value: 'prescription', label: '处方单' },
  { value: 'bill', label: '费用清单' },
  { value: 'appointment', label: '预约提醒' },
];

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'sent', label: '已发送' },
  { value: 'failed', label: '发送失败' },
  { value: 'pending', label: '待发送' },
];

const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${min}`;
};

const getStatusBadge = (status: EmailLogStatus) => {
  switch (status) {
    case 'sent':
      return (
        <Badge variant="default" className="bg-green-600 font-normal">
          {EMAIL_LOG_STATUS_LABELS[status]}
        </Badge>
      );
    case 'failed':
      return (
        <Badge variant="destructive" className="font-normal">
          {EMAIL_LOG_STATUS_LABELS[status]}
        </Badge>
      );
    case 'pending':
      return (
        <Badge variant="secondary" className="font-normal">
          {EMAIL_LOG_STATUS_LABELS[status]}
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

export default function EmailLogsPage() {
  const [logs, setLogs] = useState<EmailSendLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [resendingId, setResendingId] = useState<string | null>(null);

  // 筛选
  const [docType, setDocType] = useState('');
  const [status, setStatus] = useState('');
  const [recipientKeyword, setRecipientKeyword] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listEmailLogs({
        page,
        pageSize: PAGE_SIZE,
        documentType: docType || undefined,
        status: (status as EmailLogStatus) || undefined,
        recipientEmail: recipientKeyword.trim() || undefined,
      });
      setLogs(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载邮件发送记录失败', err);
      toast.error('加载邮件发送记录失败');
    } finally {
      setLoading(false);
    }
  }, [page, docType, status, recipientKeyword]);

  useEffect(() => {
    void fetchLogs();
  }, [fetchLogs]);

  const handleSearch = () => {
    setPage(1);
    void fetchLogs();
  };

  const handleResend = async (log: EmailSendLog) => {
    setResendingId(log.id);
    try {
      await resendEmailLog(log.id);
      toast.success('重发请求已提交');
      void fetchLogs();
    } catch (err: unknown) {
      logger.error('重发邮件失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(
        axiosErr.response?.data?.error?.message || '重发失败，请稍后重试',
      );
    } finally {
      setResendingId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">发送记录</h1>
        <p className="text-sm text-slate-500 mt-1">
          查看所有邮件发送记录，支持按类型、状态和收件人筛选
        </p>
      </div>

      {/* 筛选栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-sm text-slate-600">文档类型</label>
              <Select value={docType} onValueChange={setDocType}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="全部类型" />
                </SelectTrigger>
                <SelectContent>
                  {DOC_TYPE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-slate-600">发送状态</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-slate-600">收件人</label>
              <Input
                className="w-[200px]"
                placeholder="搜索收件邮箱"
                value={recipientKeyword}
                onChange={(e) => setRecipientKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSearch();
                }}
              />
            </div>
            <Button onClick={handleSearch}>
              <Search className="w-4 h-4 mr-2" />
              搜索
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setDocType('');
                setStatus('');
                setRecipientKeyword('');
                setPage(1);
                setTimeout(() => void fetchLogs(), 0);
              }}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between py-4">
          <CardTitle className="text-base font-semibold">
            <span className="flex items-center gap-2">
              <MailCheck className="w-4 h-4" />
              发送记录
              <span className="text-sm font-normal text-slate-500">
                共 {total} 条
              </span>
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              加载中...
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>收件人</TableHead>
                    <TableHead>患者</TableHead>
                    <TableHead>模板/文档类型</TableHead>
                    <TableHead>单据编号</TableHead>
                    <TableHead>发送时间</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>失败原因</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-12 text-slate-400"
                      >
                        暂无发送记录
                      </TableCell>
                    </TableRow>
                  ) : (
                    logs.map((log: EmailSendLog) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-medium">
                          {log.recipientEmail}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {log.patientName || '-'}
                        </TableCell>
                        <TableCell>{log.documentType || '-'}</TableCell>
                        <TableCell className="text-slate-600 font-mono text-sm">
                          {log.recordNo || '-'}
                        </TableCell>
                        <TableCell className="text-slate-500 text-sm">
                          {formatDateTime(log.createdAt)}
                        </TableCell>
                        <TableCell>{getStatusBadge(log.status)}</TableCell>
                        <TableCell className="text-red-500 text-sm max-w-[200px] truncate">
                          {log.errorMessage || '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleResend(log)}
                            disabled={resendingId === log.id}
                            aria-label="重发"
                          >
                            {resendingId === log.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <RotateCw className="w-4 h-4" />
                            )}
                            <span className="ml-1">重发</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>

              {/* 分页 */}
              {total > 0 && (
                <div className="flex items-center justify-between px-4 py-3 border-t">
                  <div className="text-sm text-slate-500">
                    第 {page} / {totalPages} 页，共 {total} 条
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={page >= totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
