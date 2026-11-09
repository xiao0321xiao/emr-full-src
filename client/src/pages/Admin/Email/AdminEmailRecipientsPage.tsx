import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import AdminEmailSidebar from '@client/src/components/AdminEmailSidebar';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import {
  getEmailRecipients,
  updateEmailRecipient,
  importEmailRecipients,
  deleteEmailRecipient,
  batchDeleteEmailRecipients,
  clearTestRecipients,
} from '@client/src/api/email-management';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Checkbox } from '@client/src/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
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
  Trash2,
  UserPlus,
  DatabaseZap,
} from 'lucide-react';
import type { EmailRecipientItem } from '@shared/api.interface';

const AdminEmailRecipientsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useHisAuth();

  const [recipients, setRecipients] = useState<EmailRecipientItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 筛选
  const [keyword, setKeyword] = useState('');
  const [hasEmail, setHasEmail] = useState<string>('yes');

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

  // 单条删除确认
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletingName, setDeletingName] = useState('');
  const [deleting, setDeleting] = useState(false);

  // 批量选择
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchDeleteDialogOpen, setBatchDeleteDialogOpen] = useState(false);
  const [batchDeleting, setBatchDeleting] = useState(false);

  // 从患者选择弹窗
  const [patientDialogOpen, setPatientDialogOpen] = useState(false);
  const [patientSearch, setPatientSearch] = useState('');
  const [patientList, setPatientList] = useState<EmailRecipientItem[]>([]);
  const [patientLoading, setPatientLoading] = useState(false);
  const [patientSelectedIds, setPatientSelectedIds] = useState<Set<string>>(new Set());
  const [batchEmail, setBatchEmail] = useState('');
  const [patientSaving, setPatientSaving] = useState(false);

  // 清理测试数据确认
  const [clearTestDialogOpen, setClearTestDialogOpen] = useState(false);
  const [clearingTest, setClearingTest] = useState(false);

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
      // 清空已选（翻页后）
      setSelectedIds(new Set());
    } catch (err: unknown) {
      logger.error('加载收件人失败', err);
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
  }, [navigate, page, pageSize, keyword, hasEmail]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate('/his/login', { replace: true });
      return;
    }
    void fetchRecipients();
  }, [isAuthenticated, authLoading, navigate, fetchRecipients]);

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

  // 单条删除
  const handleDeleteClick = (item: EmailRecipientItem) => {
    setDeletingId(item.id);
    setDeletingName(item.name);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    setDeleting(true);
    try {
      await deleteEmailRecipient(deletingId);
      toast.success('删除成功');
      setDeleteDialogOpen(false);
      setDeletingId(null);
      setDeletingName('');
      void fetchRecipients();
    } catch (err: unknown) {
      logger.error('删除收件人失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        axiosErr.response?.data?.error?.message || '删除失败，请稍后重试';
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  // 批量选择
  const allSelected = recipients.length > 0 && selectedIds.size === recipients.length;
  const someSelected = selectedIds.size > 0 && selectedIds.size < recipients.length;

  const handleToggleAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(recipients.map((r) => r.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleToggleOne = (id: string, checked: boolean) => {
    const next = new Set(selectedIds);
    if (checked) {
      next.add(id);
    } else {
      next.delete(id);
    }
    setSelectedIds(next);
  };

  const handleBatchDelete = () => {
    if (selectedIds.size === 0) return;
    setBatchDeleteDialogOpen(true);
  };

  const handleBatchDeleteConfirm = async () => {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    setBatchDeleting(true);
    try {
      const result = await batchDeleteEmailRecipients(ids);
      toast.success(`已删除 ${result.count} 条`);
      setBatchDeleteDialogOpen(false);
      setSelectedIds(new Set());
      void fetchRecipients();
    } catch (err: unknown) {
      logger.error('批量删除收件人失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        axiosErr.response?.data?.error?.message || '批量删除失败，请稍后重试';
      toast.error(msg);
    } finally {
      setBatchDeleting(false);
    }
  };

  // 从患者选择弹窗
  const searchPatientsForDialog = useCallback(async () => {
    setPatientLoading(true);
    try {
      const result = await getEmailRecipients({
        page: 1,
        pageSize: 50,
        keyword: patientSearch.trim() || undefined,
      });
      setPatientList(result.items);
    } catch (err: unknown) {
      logger.error('搜索患者失败', err);
      toast.error('搜索失败，请稍后重试');
    } finally {
      setPatientLoading(false);
    }
  }, [patientSearch]);

  const openPatientDialog = () => {
    setPatientSearch('');
    setPatientList([]);
    setPatientSelectedIds(new Set());
    setBatchEmail('');
    setPatientDialogOpen(true);
    setTimeout(() => void searchPatientsForDialog(), 0);
  };

  const handlePatientSearch = () => {
    void searchPatientsForDialog();
  };

  const handleTogglePatient = (id: string, checked: boolean) => {
    const next = new Set(patientSelectedIds);
    if (checked) {
      next.add(id);
    } else {
      next.delete(id);
    }
    setPatientSelectedIds(next);
  };

  const handleAddFromPatients = async () => {
    if (patientSelectedIds.size === 0) {
      toast.error('请至少选择一位患者');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (batchEmail.trim() && !emailRegex.test(batchEmail.trim())) {
      toast.error('邮箱格式不正确');
      return;
    }

    const ids = Array.from(patientSelectedIds);
    setPatientSaving(true);
    try {
      let successCount = 0;
      let failCount = 0;

      for (const id of ids) {
        try {
          await updateEmailRecipient(id, {
            email: batchEmail.trim() || undefined,
          });
          successCount += 1;
        } catch (e: unknown) {
          failCount += 1;
          logger.warn(`更新患者邮箱失败 id=${id}`, e);
        }
      }

      if (failCount === 0) {
        toast.success(`已更新 ${successCount} 位患者的邮箱信息`);
      } else {
        toast.success(`完成：成功 ${successCount} 条，失败 ${failCount} 条`);
      }
      setPatientDialogOpen(false);
      void fetchRecipients();
    } catch (err: unknown) {
      logger.error('从患者添加失败', err);
      toast.error('操作失败，请稍后重试');
    } finally {
      setPatientSaving(false);
    }
  };

  // 清理测试数据
  const handleClearTest = async () => {
    setClearingTest(true);
    try {
      const result = await clearTestRecipients();
      toast.success(`已清理 ${result.clearedCount} 条测试数据`);
      setClearTestDialogOpen(false);
      void fetchRecipients();
    } catch (err: unknown) {
      logger.error('清理测试数据失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        axiosErr.response?.data?.error?.message || '清理失败，请稍后重试';
      toast.error(msg);
    } finally {
      setClearingTest(false);
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  if (!isAuthenticated) return null;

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
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                onClick={() => setClearTestDialogOpen(true)}
                style={{ color: '#c53030', borderColor: '#feb2b2' }}
              >
                <DatabaseZap className="w-4 h-4 mr-2" />
                清理测试数据
              </Button>
              <Button variant="outline" onClick={openPatientDialog}>
                <UserPlus className="w-4 h-4 mr-2" />
                从患者选择
              </Button>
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

          {/* 批量操作条 */}
          {selectedIds.size > 0 && (
            <div
              className="bg-white rounded-lg p-3 mb-4 flex items-center justify-between"
              style={{
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                borderLeft: '3px solid #3182ce',
              }}
            >
              <span className="text-[14px] text-gray-700">
                已选中 <strong>{selectedIds.size}</strong> 条
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleBatchDelete}
                style={{ color: '#c53030', borderColor: '#feb2b2' }}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                批量删除
              </Button>
            </div>
          )}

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
                        <th className="px-4 py-3 w-[40px]">
                          <Checkbox
                            checked={allSelected}
                            onCheckedChange={(checked: boolean | 'indeterminate') =>
                              handleToggleAll(checked === true)
                            }
                            aria-label="全选"
                          />
                        </th>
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
                        <th className="text-center px-4 py-3 text-[13px] font-medium text-gray-600 w-[160px]">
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
                            <Checkbox
                              checked={selectedIds.has(item.id)}
                              onCheckedChange={(checked: boolean | 'indeterminate') =>
                                handleToggleOne(item.id, checked === true)
                              }
                              aria-label={`选择 ${item.name}`}
                            />
                          </td>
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
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEdit(item)}
                              >
                                <Edit3 className="w-4 h-4 mr-1" />
                                编辑
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteClick(item)}
                                style={{ color: '#c53030' }}
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                删除
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {recipients.length === 0 && (
                        <tr>
                          <td
                            colSpan={8}
                            className="text-center py-16 text-gray-400"
                          >
                            <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p className="mb-4">暂无收件人，可添加或从患者选择</p>
                            <div className="flex items-center justify-center gap-3">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={openPatientDialog}
                              >
                                <UserPlus className="w-4 h-4 mr-1" />
                                从患者选择
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setImportDialogOpen(true)}
                              >
                                <Upload className="w-4 h-4 mr-1" />
                                批量导入
                              </Button>
                            </div>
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

      {/* 单条删除确认弹窗 */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>删除收件人</DialogTitle>
            <DialogDescription>
              确定要删除此收件人吗？删除后将清空该患者的邮箱信息，患者档案保留。
            </DialogDescription>
          </DialogHeader>
          {deletingName && (
            <div className="py-2">
              <p className="text-[14px] text-gray-600">
                患者姓名：<strong className="text-gray-800">{deletingName}</strong>
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleting}
            >
              取消
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              disabled={deleting}
              style={{ backgroundColor: '#c53030' }}
              className="hover:opacity-90"
            >
              {deleting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <Trash2 className="w-4 h-4 mr-1" />
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 批量删除确认弹窗 */}
      <Dialog open={batchDeleteDialogOpen} onOpenChange={setBatchDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>批量删除</DialogTitle>
            <DialogDescription>
              确定要删除选中的 <strong>{selectedIds.size}</strong> 条收件人吗？
              删除后将清空这些患者的邮箱信息，患者档案保留。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setBatchDeleteDialogOpen(false)}
              disabled={batchDeleting}
            >
              取消
            </Button>
            <Button
              onClick={handleBatchDeleteConfirm}
              disabled={batchDeleting}
              style={{ backgroundColor: '#c53030' }}
              className="hover:opacity-90"
            >
              {batchDeleting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <Trash2 className="w-4 h-4 mr-1" />
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 从患者选择弹窗 */}
      <Dialog open={patientDialogOpen} onOpenChange={setPatientDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>从患者库添加收件人</DialogTitle>
            <DialogDescription>
              搜索并选择患者，可批量设置邮箱。已在收件人列表中的患者也可以通过此入口快速设置邮箱。
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="搜索患者姓名/编号..."
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handlePatientSearch()}
                  className="pl-9"
                />
              </div>
              <Button onClick={handlePatientSearch} disabled={patientLoading}>
                {patientLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4 mr-1" />
                )}
                搜索
              </Button>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden max-h-[300px] overflow-y-auto">
              {patientLoading && patientList.length === 0 ? (
                <div className="py-8 text-center text-gray-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" style={{ color: '#3182ce' }} />
                  <span className="text-[13px]">加载中...</span>
                </div>
              ) : patientList.length === 0 ? (
                <div className="py-8 text-center text-gray-400">
                  <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <span className="text-[13px]">暂无匹配的患者</span>
                </div>
              ) : (
                <table className="w-full">
                  <thead className="sticky top-0 bg-gray-50">
                    <tr className="border-b border-gray-200">
                      <th className="px-3 py-2 w-[40px]"></th>
                      <th className="text-left px-3 py-2 text-[12px] font-medium text-gray-600">姓名</th>
                      <th className="text-left px-3 py-2 text-[12px] font-medium text-gray-600 w-[60px]">性别</th>
                      <th className="text-left px-3 py-2 text-[12px] font-medium text-gray-600 w-[60px]">年龄</th>
                      <th className="text-left px-3 py-2 text-[12px] font-medium text-gray-600 w-[120px]">编号</th>
                      <th className="text-left px-3 py-2 text-[12px] font-medium text-gray-600">邮箱状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patientList.map((item: EmailRecipientItem) => (
                      <tr
                        key={item.id}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="px-3 py-2">
                          <Checkbox
                            checked={patientSelectedIds.has(item.id)}
                            onCheckedChange={(checked: boolean | 'indeterminate') =>
                              handleTogglePatient(item.id, checked === true)
                            }
                            aria-label={`选择 ${item.name}`}
                          />
                        </td>
                        <td className="px-3 py-2 text-[13px] font-medium text-gray-800">
                          {item.name}
                        </td>
                        <td className="px-3 py-2 text-[12px] text-gray-600">
                          {item.gender || '-'}
                        </td>
                        <td className="px-3 py-2 text-[12px] text-gray-600">
                          {item.age || '-'}
                        </td>
                        <td className="px-3 py-2 text-[11px] text-gray-500">
                          {item.patientKey}
                        </td>
                        <td className="px-3 py-2 text-[12px]">
                          {item.email ? (
                            <span className="text-green-600 truncate max-w-[120px] inline-block align-bottom">
                              {item.email}
                            </span>
                          ) : (
                            <span className="text-gray-400">未配置</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="batch-email" className="text-[13px] text-gray-600">
                批量设置邮箱（可选）
              </Label>
              <Input
                id="batch-email"
                type="email"
                value={batchEmail}
                onChange={(e) => setBatchEmail(e.target.value)}
                placeholder="填写后将为所有选中患者设置同一个邮箱，留空则保持不变"
              />
              <p className="text-[12px] text-gray-400">
                已选择 {patientSelectedIds.size} 位患者
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPatientDialogOpen(false)}
              disabled={patientSaving}
            >
              取消
            </Button>
            <Button
              onClick={handleAddFromPatients}
              disabled={patientSaving || patientSelectedIds.size === 0}
            >
              {patientSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <UserPlus className="w-4 h-4 mr-1" />
              确认添加/设置
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 清理测试数据确认弹窗 */}
      <Dialog open={clearTestDialogOpen} onOpenChange={setClearTestDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>清理测试数据</DialogTitle>
            <DialogDescription>
              确定要清空所有测试邮箱数据吗？将清除所有 example.com / test.com 等测试域名的邮箱。
              患者档案保留，仅清空邮箱字段。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setClearTestDialogOpen(false)}
              disabled={clearingTest}
            >
              取消
            </Button>
            <Button
              onClick={handleClearTest}
              disabled={clearingTest}
              style={{ backgroundColor: '#c53030' }}
              className="hover:opacity-90"
            >
              {clearingTest && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <DatabaseZap className="w-4 h-4 mr-1" />
              确认清理
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminEmailRecipientsPage;
