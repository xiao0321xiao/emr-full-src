import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import AdminEmailSidebar from '@client/src/components/AdminEmailSidebar';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import {
  getEmailRecipients,
  updateEmailRecipient,
  importEmailRecipients,
} from '@client/src/api/email-management';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import {
  Users,
  Plus,
  Search,
  Edit3,
  Loader2,
  AlertTriangle,
  Mail,
  ChevronLeft,
  ChevronRight,
  Upload,
} from 'lucide-react';
import type { EmailRecipientItem } from '@shared/api.interface';

const AdminEmailRecipientsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAdminAuth();

  const [recipients, setRecipients] = useState<EmailRecipientItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 筛选
  const [keyword, setKeyword] = useState('');
  const [hasEmail, setHasEmail] = useState<string>('');

  // 编辑弹窗
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editGuardianEmail, setEditGuardianEmail] = useState('');
  const [saving, setSaving] = useState(false);

  // 导入弹窗
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importing, setImporting] = useState(false);

  const fetchRecipients = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Parameters<typeof getEmailRecipients>[0] = {
        page,
        pageSize,
        keyword: keyword.trim() || undefined,
        hasEmail: hasEmail === '' ? undefined : hasEmail === 'yes',
      };
      const result = await getEmailRecipients(params);
      setRecipients(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载收件人失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(
        axiosErr.response?.data?.error?.message || '加载失败，请稍后重试',
      );
    } finally {
      setLoading(false);
    }
  }, [navigate, page, pageSize, keyword, hasEmail]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    void fetchRecipients();
  }, [isAdmin, navigate, fetchRecipients]);

  const handleSearch = () => {
    setPage(1);
    setTimeout(() => void fetchRecipients(), 0);
  };

  const handleEdit = (item: EmailRecipientItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditEmail(item.email || '');
    setEditGuardianEmail(item.guardianEmail || '');
    setEditDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editingId) return;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (editEmail && !emailRegex.test(editEmail.trim())) {
      toast.error('患者邮箱格式不正确');
      return;
    }
    if (editGuardianEmail && !emailRegex.test(editGuardianEmail.trim())) {
      toast.error('监护人邮箱格式不正确');
      return;
    }
    setSaving(true);
    try {
      await updateEmailRecipient(editingId, {
        email: editEmail.trim(),
        guardianEmail: editGuardianEmail.trim(),
      });
      toast.success('已保存');
      setEditDialogOpen(false);
      void fetchRecipients();
    } catch (err: unknown) {
      logger.error('保存收件人失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        axiosErr.response?.data?.error?.message || '保存失败，请稍后重试';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleImport = async () => {
    if (!importText.trim()) {
      toast.error('请输入要导入的内容');
      return;
    }
    setImporting(true);
    try {
      const lines = importText.trim().split('\n');
      const items = lines
        .map((line) => line.trim())
        .filter((line) => line && line.includes(','))
        .map((line) => {
          const parts = line.split(',').map((s) => s.trim());
          return {
            patientKey: parts[0] || undefined,
            name: parts[1] || undefined,
            email: parts[2] || undefined,
            guardianEmail: parts[3] || undefined,
          };
        });

      if (items.length === 0) {
        toast.error('没有有效的导入数据');
        return;
      }

      const result = await importEmailRecipients(items);
      toast.success(`导入完成：成功 ${result.success} 条，失败 ${result.failed} 条`);
      if (result.errors.length > 0) {
        logger.warn('导入部分失败', result.errors);
      }
      setImportDialogOpen(false);
      setImportText('');
      void fetchRecipients();
    } catch (err: unknown) {
      logger.error('导入失败', err);
      toast.error('导入失败，请稍后重试');
    } finally {
      setImporting(false);
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  if (!isAdmin) return null;

  // 统计
  const withEmailCount = recipients.filter((r) => r.email).length;

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#f7fafc' }}>
      <AdminEmailSidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="mx-auto" style={{ maxWidth: '1100px' }}>
          {/* 页面标题 */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#3182ce' }}
              >
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">收件人管理</h1>
                <p className="text-[13px] text-gray-500">
                  管理患者邮箱信息，用于邮件通知发送
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setImportDialogOpen(true)}>
                <Upload className="w-4 h-4 mr-2" />
                批量导入
              </Button>
            </div>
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
                <label className="text-[13px] text-gray-600 mb-1 block">搜索（姓名/编号/邮箱）</label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="搜索收件人..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="w-[160px]">
                <label className="text-[13px] text-gray-600 mb-1 block">邮箱状态</label>
                <select
                  value={hasEmail}
                  onChange={(e) => setHasEmail(e.target.value)}
                  className="h-9 w-full rounded-md border border-gray-200 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="">全部</option>
                  <option value="yes">已配置邮箱</option>
                  <option value="no">未配置邮箱</option>
                </select>
              </div>
              <Button onClick={handleSearch} size="sm">
                <Search className="w-4 h-4 mr-1" />
                查询
              </Button>
            </div>
          </div>

          {/* 统计 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div
              className="bg-white rounded-lg p-4"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <div className="text-[13px] text-gray-500 mb-1">总收件人数</div>
              <div className="text-2xl font-bold text-gray-800">{total}</div>
            </div>
            <div
              className="bg-white rounded-lg p-4"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <div className="text-[13px] text-gray-500 mb-1">本页已配置邮箱</div>
              <div className="text-2xl font-bold text-green-600">
                {withEmailCount}
              </div>
            </div>
            <div
              className="bg-white rounded-lg p-4"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <div className="text-[13px] text-gray-500 mb-1">本页未配置</div>
              <div className="text-2xl font-bold text-orange-500">
                {recipients.length - withEmailCount}
              </div>
            </div>
          </div>

          {/* 列表 */}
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
                          患者姓名
                        </th>
                        <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-[100px]">
                          性别
                        </th>
                        <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-[80px]">
                          年龄
                        </th>
                        <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-[200px]">
                          患者邮箱
                        </th>
                        <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-[200px]">
                          监护人邮箱
                        </th>
                        <th className="text-left px-4 py-3 text-[13px] font-medium text-gray-600 w-[130px]">
                          编号
                        </th>
                        <th className="text-center px-4 py-3 text-[13px] font-medium text-gray-600 w-[100px]">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {recipients.map((item: EmailRecipientItem) => (
                        <tr
                          key={item.id}
                          className="border-b border-gray-100 hover:bg-gray-50"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-8 h-8 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: '#ebf8ff', color: '#3182ce' }}
                              >
                                <Users className="w-4 h-4" />
                              </div>
                              <span className="text-[14px] font-medium text-gray-800">
                                {item.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[13px] text-gray-600">
                            {item.gender || '-'}
                          </td>
                          <td className="px-4 py-3 text-[13px] text-gray-600">
                            {item.age || '-'}
                          </td>
                          <td className="px-4 py-3">
                            {item.email ? (
                              <div className="flex items-center gap-1.5 text-[13px] text-green-600">
                                <Mail className="w-4 h-4" />
                                <span className="truncate max-w-[160px]">{item.email}</span>
                              </div>
                            ) : (
                              <span className="text-[13px] text-gray-400">未配置</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {item.guardianEmail ? (
                              <div className="flex items-center gap-1.5 text-[13px] text-blue-600">
                                <Mail className="w-4 h-4" />
                                <span className="truncate max-w-[160px]">{item.guardianEmail}</span>
                              </div>
                            ) : (
                              <span className="text-[13px] text-gray-400">未配置</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-[12px] text-gray-500">
                            <div>{item.patientKey}</div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(item)}
                            >
                              <Edit3 className="w-4 h-4 mr-1" />
                              编辑
                            </Button>
                          </td>
                        </tr>
                      ))}
                      {recipients.length === 0 && (
                        <tr>
                          <td
                            colSpan={7}
                            className="text-center py-12 text-gray-400"
                          >
                            <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>暂无收件人记录</p>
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

      {/* 编辑弹窗 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>编辑收件人邮箱</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>姓名</Label>
              <div className="mt-1 text-[14px] text-gray-700">{editName}</div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="patient-email">患者邮箱</Label>
              <Input
                id="patient-email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                placeholder="请输入患者邮箱地址"
              />
              <p className="text-[12px] text-gray-400">留空表示未配置</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="guardian-email">监护人邮箱</Label>
              <Input
                id="guardian-email"
                value={editGuardianEmail}
                onChange={(e) => setEditGuardianEmail(e.target.value)}
                placeholder="请输入监护人邮箱地址"
              />
              <p className="text-[12px] text-gray-400">留空表示未配置</p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
            >
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 导入弹窗 */}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>批量导入收件人</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-[13px] text-gray-600">
              每行一条记录，格式：
              <code className="mx-1 px-1.5 py-0.5 bg-gray-100 rounded text-[12px]">
                患者编号,姓名,邮箱,监护人邮箱
              </code>
            </p>
            <p className="text-[12px] text-gray-400">
              示例：P001,张三,zhangsan@example.com,father@example.com
            </p>
            <Textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="P001,张三,zhangsan@example.com,father@example.com&#10;P002,李四,lisi@example.com,"
              rows={10}
              className="font-mono text-sm"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setImportDialogOpen(false)}
            >
              取消
            </Button>
            <Button onClick={handleImport} disabled={importing}>
              {importing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <Upload className="w-4 h-4 mr-2" />
              开始导入
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminEmailRecipientsPage;
