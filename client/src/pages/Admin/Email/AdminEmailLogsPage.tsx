import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import AdminEmailSidebar from '@client/src/components/AdminEmailSidebar';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import {
  getEmailLogs,
  resendEmailLog,
  exportEmailLogsCsv,
} from '@client/src/api/email-management';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Mail,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Download,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
} from 'lucide-react';
import type { EmailLogItem } from '@shared/api.interface';
import { showConfirm } from '@lark-apaas/client-toolkit';

const STATUS_OPTIONS = [
  { value: '', label: '全部状态' },
  { value: 'success', label: '成功' },
  { value: 'failed', label: '失败' },
  { value: 'skipped', label: '已跳过' },
  { value: 'pending', label: '待发送' },
];

const STATUS_MAP: Record<string, { label: string; variant: 'default' | 'destructive' | 'secondary' | 'outline'; icon: typeof CheckCircle2; color: string }> = {
  success: { label: '成功', variant: 'default', icon: CheckCircle2, color: 'text-green-600' },
  failed: { label: '失败', variant: 'destructive', icon: XCircle, color: 'text-red-600' },
  skipped: { label: '已跳过', variant: 'outline', icon: AlertTriangle, color: 'text-gray-500' },
  pending: { label: '待发送', variant: 'secondary', icon: Clock, color: 'text-blue-600' },
  sent: { label: '已发送', variant: 'default', icon: CheckCircle2, color: 'text-green-600' },
};

const AdminEmailLogsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useHisAuth();

  const [logs, setLogs] = useState<EmailLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 筛选
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');
  const [docType, setDocType] = useState('');
  const [trigger, setTrigger] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // 重发状态
  const [resendingId, setResendingId] = useState<string | null>(null);

  // 详情弹窗
  const [detailLog, setDetailLog] = useState<EmailLogItem | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Parameters<typeof getEmailLogs>[0] = {
        page,
        pageSize,
        status: status || undefined,
        docType: docType || undefined,
        trigger: trigger || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      };
      if (keyword.trim()) {
        params.patientName = keyword.trim();
      }
      const result = await getEmailLogs(params);
      setLogs(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载发送记录失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        navigate('/his/login', { replace: true });
        return;
      }
      setError(
        axiosErr.response?.data?.error?.message || '加载失败，请稍后重试',
      );
    } finally {
      setLoading(false);
    }
  }, [navigate, page, pageSize, keyword, status, docType, trigger, startDate, endDate]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate('/his/login', { replace: true });
      return;
    }
    void fetchLogs();
  }, [isAuthenticated, authLoading, navigate, fetchLogs]);

  const handleSearch = () => {
    setPage(1);
    setTimeout(() => void fetchLogs(), 0);
  };

  const handleResend = async (id: string) => {
    if (!await showConfirm('确定要重新发送这封邮件吗？')) return;
    setResendingId(id);
    try {
      const result = await resendEmailLog(id);
      if (result.ok) {
        toast.success('重发成功');
        void fetchLogs();
      } else {
        toast.error(result.error || '重发失败');
      }
    } catch (err: unknown) {
      logger.error(`重发邮件失败 id=${id}`, err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '重发失败，请稍后重试');
    } finally {
      setResendingId(null);
    }
  };

  const handleExport = async () => {
    try {
      const url = await exportEmailLogsCsv({
        status: status || undefined,
        docType: docType || undefined,
        trigger: trigger || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      const a = document.createElement('a');
      a.href = url;
      a.download = `email_logs_${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success('导出成功');
    } catch (err: unknown) {
      logger.error('导出失败', err);
      toast.error('导出失败，请稍后重试');
    }
  };

  const handleDownloadAttachment = (att: { filename: string; contentBase64: string }) => {
    try {
      const link = document.createElement('a');
      link.href = `data:application/octet-stream;base64,${att.contentBase64}`;
      link.download = att.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('已开始下载');
    } catch (err: unknown) {
      logger.error('下载附件失败', err);
      toast.error('下载失败，请稍后重试');
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  if (!isAuthenticated) return null;

  // 统计
  const stats = {
    total,
    success: logs.filter((l) => l.status === 'success' || l.status === 'sent').length,
    failed: logs.filter((l) => l.status === 'failed').length,
  };

  const getStatusInfo = (s: string) => {
    return STATUS_MAP[s] || { label: s, variant: 'secondary' as const, icon: Clock, color: 'text-gray-500' };
  };

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#f7fafc' }}>
      <AdminEmailSidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="mx-auto" style={{ maxWidth: '1200px' }}>
          {/* 页面标题 */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#3182ce' }}
              >
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">发送记录</h1>
                <p className="text-[13px] text-gray-500">
                  查看所有邮件的发送状态与详情
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              导出 CSV
            </Button>
          </div>

          {/* 错误提示 */}
          {error && (
            <div
              className="flex items-center gap-2 p-4 rounded-lg mb-4"
              style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
            >
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span className="text-[14px]">{error}</span>
            </div>
          )}

          {/* 筛选栏 */}
          <div
            className="bg-white rounded-lg p-4 mb-4"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <div className="flex flex-wrap gap-3 items-end">
              <div className="flex-1 min-w-[200px]">
                <label className="text-[13px] text-gray-600 mb-1 block">搜索（患者姓名）</label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="搜索患者姓名..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="w-[160px]">
                <label className="text-[13px] text-gray-600 mb-1 block">状态</label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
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
              <div className="w-[140px]">
                <label className="text-[13px] text-gray-600 mb-1 block">开始日期</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-9"
                />
              </div>
              <div className="w-[140px]">
                <label className="text-[13px] text-gray-600 mb-1 block">结束日期</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-9"
                />
              </div>
              <Button onClick={handleSearch} size="sm">
                <RefreshCw className="w-4 h-4 mr-1" />
                查询
              </Button>
            </div>
          </div>

          {/* 统计卡片 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div
              className="bg-white rounded-lg p-4"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <div className="text-[13px] text-gray-500 mb-1">总记录数</div>
              <div className="text-2xl font-bold text-gray-800">{total}</div>
            </div>
            <div
              className="bg-white rounded-lg p-4"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <div className="text-[13px] text-gray-500 mb-1">成功发送</div>
              <div className="text-2xl font-bold text-green-600">
                {logs.filter((l) => l.status === 'success').length}
                <span className="text-sm font-normal text-gray-400 ml-1">（本页）</span>
              </div>
            </div>
            <div
              className="bg-white rounded-lg p-4"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <div className="text-[13px] text-gray-500 mb-1">发送失败</div>
              <div className="text-2xl font-bold text-red-600">
                {logs.filter((l) => l.status === 'failed').length}
                <span className="text-sm font-normal text-gray-400 ml-1">（本页）</span>
              </div>
            </div>
          </div>

          {/* 记录列表 */}
          <div
            className="bg-white rounded-lg overflow-hidden"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2
                  className="w-8 h-8 animate-spin"
                  style={{ color: '#3182ce' }}
                />
                <span className="ml-3 text-gray-500">加载中...</span>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr
                        className="border-b border-gray-200"
                        style={{ backgroundColor: '#f7fafc' }}
                      >
                        <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600">
                          主题
                        </th>
                        <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-[180px]">
                          收件人
                        </th>
                        <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-[100px]">
                          类型
                        </th>
                        <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-[100px]">
                          触发
                        </th>
                        <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-[100px]">
                          状态
                        </th>
                        <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-[160px]">
                          发送时间
                        </th>
                        <th className="text-center px-4 py-3 text-[13px] font-medium text-gray-600 w-[140px]">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((log: EmailLogItem) => {
                        const s = getStatusInfo(log.status);
                        const Icon = s.icon;
                        return (
                          <tr
                            key={log.id}
                            className="border-b border-gray-100 hover:bg-gray-50"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                <span className="text-[14px] text-gray-800 truncate max-w-[300px]">
                                  {log.subject || '(无主题)'}
                                </span>
                              </div>
                              {log.patientName && (
                                <div className="text-[12px] text-gray-400 mt-1 ml-6">
                                  患者：{log.patientName}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-[13px] text-gray-600">
                              {log.recipientEmail}
                            </td>
                            <td className="px-4 py-3 text-[13px] text-gray-500">
                              {log.documentType}
                            </td>
                            <td className="px-4 py-3 text-[13px] text-gray-500">
                              {log.trigger === 'auto' ? '自动' : '手动'}
                            </td>
                            <td className="px-4 py-3">
                              <div className={`flex items-center gap-1.5 ${s.color}`}>
                                <Icon className="w-4 h-4" />
                                <span className="text-[13px]">{s.label}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-[13px] text-gray-500">
                              {new Date(log.createdAt).toLocaleString('zh-CN', {
                                year: 'numeric',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setDetailLog(log)}
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  详情
                                </Button>
                                {log.status === 'failed' && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleResend(log.id)}
                                    disabled={resendingId === log.id}
                                    style={{ color: '#dd6b20', borderColor: '#fbd38d' }}
                                  >
                                    {resendingId === log.id ? (
                                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                    ) : (
                                      <RefreshCw className="w-4 h-4 mr-1" />
                                    )}
                                    重发
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {logs.length === 0 && (
                        <tr>
                          <td
                            colSpan={7}
                            className="text-center py-12 text-gray-400"
                          >
                            <Mail className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>暂无发送记录</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* 分页 */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                    <div className="text-[13px] text-gray-500">
                      共 {total} 条记录，第 {page} / {totalPages} 页
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <span className="px-3 text-[13px] text-gray-600">
                        {page}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setPage((p) => Math.min(totalPages, p + 1))
                        }
                        disabled={page === totalPages}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* 详情弹窗 */}
      {detailLog && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setDetailLog(null)}
        >
          <div
            className="bg-white rounded-lg w-full max-w-lg max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">邮件详情</h3>
              <button
                onClick={() => setDetailLog(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <div className="text-[12px] text-gray-500 mb-1">主题</div>
                <div className="text-[14px] text-gray-800 font-medium">
                  {detailLog.subject || '(无主题)'}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[12px] text-gray-500 mb-1">收件人</div>
                  <div className="text-[14px] text-gray-700">
                    {detailLog.recipientEmail}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-gray-500 mb-1">状态</div>
                  <div className={`text-[14px] ${getStatusInfo(detailLog.status).color}`}>
                    {getStatusInfo(detailLog.status).label}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-gray-500 mb-1">文书类型</div>
                  <div className="text-[14px] text-gray-700">
                    {detailLog.documentType || '-'}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-gray-500 mb-1">触发方式</div>
                  <div className="text-[14px] text-gray-700">
                    {detailLog.trigger === 'auto' ? '自动触发' : '手动发送'}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-gray-500 mb-1">发送时间</div>
                  <div className="text-[14px] text-gray-700">
                    {new Date(detailLog.createdAt).toLocaleString('zh-CN')}
                  </div>
                </div>
                {detailLog.messageId && (
                  <div>
                    <div className="text-[12px] text-gray-500 mb-1">Message ID</div>
                    <div className="text-[12px] text-gray-600 font-mono truncate">
                      {detailLog.messageId}
                    </div>
                  </div>
                )}
              </div>
              {detailLog.patientName && (
                <div>
                  <div className="text-[12px] text-gray-500 mb-1">患者姓名</div>
                  <div className="text-[14px] text-gray-700">
                    {detailLog.patientName}
                    {detailLog.patientKey && (
                      <span className="text-gray-400 ml-2">({detailLog.patientKey})</span>
                    )}
                  </div>
                </div>
              )}
              {detailLog.attachments && detailLog.attachments.length > 0 && (
                <div>
                  <div className="text-[12px] text-gray-500 mb-2">附件 ({detailLog.attachments.length})</div>
                  <div className="space-y-2">
                    {detailLog.attachments.map((att, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 rounded-md border border-gray-200 bg-gray-50"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <FileText size={16} className="text-blue-500 flex-shrink-0" />
                          <span className="text-[13px] text-gray-800 truncate">{att.filename}</span>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownloadAttachment(att)}
                            className="h-7 px-2 text-xs"
                          >
                            <Download size={13} className="mr-1" />
                            下载
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {detailLog.errorMessage && (
                <div>
                  <div className="text-[12px] text-gray-500 mb-1">错误信息</div>
                  <div
                    className="text-[13px] p-3 rounded-md"
                    style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
                  >
                    {detailLog.errorMessage}
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end">
              <Button onClick={() => setDetailLog(null)}>关闭</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEmailLogsPage;
