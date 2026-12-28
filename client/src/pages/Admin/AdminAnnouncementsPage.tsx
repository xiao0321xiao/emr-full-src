import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  adminListAnnouncements,
  adminCreateAnnouncement,
  adminUpdateAnnouncement,
  adminDeleteAnnouncement,
} from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { Button } from '@client/src/components/ui/button';
import { Switch } from '@client/src/components/ui/switch';
import {
  Megaphone,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  BarChart3,
  FileText,
  ListTodo,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Announcement } from '@shared/api.interface';

const PAGE_SIZE = 20;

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

const AdminAnnouncementsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAdminAuth();

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formActive, setFormActive] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchList = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const result = await adminListAnnouncements(page, PAGE_SIZE);
      setAnnouncements(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载公告列表失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, page, navigate]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    void fetchList();
  }, [isAdmin, navigate, fetchList]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormTitle('');
    setFormContent('');
    setFormActive(false);
    setShowDialog(true);
  };

  const handleOpenEdit = (item: Announcement) => {
    setEditingId(item.id);
    setFormTitle(item.title);
    setFormContent(item.content);
    setFormActive(item.isActive);
    setShowDialog(true);
  };

  const handleSave = async () => {
    if (!formTitle.trim()) {
      toast.error('请输入公告标题');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await adminUpdateAnnouncement(editingId, {
          title: formTitle.trim(),
          content: formContent,
          isActive: formActive,
        });
        toast.success('公告已更新');
      } else {
        await adminCreateAnnouncement({
          title: formTitle.trim(),
          content: formContent,
          isActive: formActive,
        });
        toast.success('公告已创建');
      }
      setShowDialog(false);
      void fetchList();
    } catch (err: unknown) {
      logger.error('保存公告失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await adminDeleteAnnouncement(id);
      toast.success('公告已删除');
      setDeleteConfirm(null);
      void fetchList();
    } catch (err: unknown) {
      logger.error('删除公告失败', err);
      toast.error('删除失败');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleActive = async (item: Announcement) => {
    try {
      await adminUpdateAnnouncement(item.id, { isActive: !item.isActive });
      toast.success(item.isActive ? '已关闭显示' : '已开启显示');
      void fetchList();
    } catch (err: unknown) {
      logger.error('切换公告状态失败', err);
      toast.error('操作失败');
    }
  };

  if (!isAdmin) return null;

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '1100px' }}>
        {/* 顶部 */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#3182ce' }}
            >
              <Megaphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 whitespace-nowrap">公告管理</h1>
              <p className="text-[13px] text-gray-500">管理首页显示的公告信息</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 flex-1 min-w-0">
            <Button
              onClick={() => navigate('/admin/dashboard')}
              variant="outline"
              className="h-9"
            >
              <BarChart3 className="w-4 h-4 mr-1" />
              <span className="hidden md:inline whitespace-nowrap">数据看板</span>
            </Button>
            <Button
              onClick={() => navigate('/admin/records')}
              variant="outline"
              className="h-9"
            >
              <FileText className="w-4 h-4 mr-1" />
              <span className="hidden md:inline whitespace-nowrap">测评记录</span>
            </Button>
            <Button
              onClick={() => navigate('/admin/tasks')}
              variant="outline"
              className="h-9"
            >
              <ListTodo className="w-4 h-4 mr-1" />
              <span className="hidden md:inline whitespace-nowrap">测评任务</span>
            </Button>
            <Button
              onClick={handleOpenCreate}
              className="h-9 bg-[#3182ce] hover:bg-[#2c5282]"
            >
              <Plus className="w-4 h-4 mr-1" />
              新建公告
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

        {/* 列表 */}
        <div
          className="bg-white rounded-lg overflow-hidden"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : announcements.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-[#718096]">
              <Megaphone className="w-12 h-12 mb-3 text-gray-300" />
              <p className="text-base">暂无公告</p>
              <p className="text-sm text-gray-400 mt-1">点击右上角"新建公告"开始创建</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {announcements.map((item) => (
                <div
                  key={item.id}
                  className="p-4 md:p-5 flex items-start justify-between gap-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-[15px] font-medium text-gray-800 truncate">
                        {item.title}
                      </h3>
                      {item.isActive ? (
                        <span className="flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-green-100 text-green-700">
                          显示中
                        </span>
                      ) : (
                        <span className="flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-gray-100 text-gray-500">
                          已关闭
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-gray-500 whitespace-pre-wrap line-clamp-3 leading-relaxed">
                      {item.content || '（无内容）'}
                    </p>
                    <p className="text-[12px] text-gray-400 mt-2">
                      创建于 {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-2">
                    <Switch
                      checked={item.isActive}
                      onCheckedChange={() => handleToggleActive(item)}
                    />
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="p-2 text-gray-400 hover:text-[#3182ce] hover:bg-[#ebf8ff] rounded-lg transition-colors"
                      aria-label="编辑公告"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(item.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      aria-label="删除公告"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 分页 */}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">
                共 {total} 条
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="px-3 py-1.5 text-sm border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  上一页
                </button>
                <span className="px-3 py-1.5 text-sm text-gray-600">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="px-3 py-1.5 text-sm border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  下一页
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 编辑弹窗 */}
      {showDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => !saving && setShowDialog(false)}
        >
          <div
            className="bg-white rounded-lg w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-[16px] font-semibold text-gray-800">
                {editingId ? '编辑公告' : '新建公告'}
              </h2>
              <button
                onClick={() => setShowDialog(false)}
                className="p-1 text-gray-400 hover:text-gray-600"
                aria-label="关闭"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-[14px] font-medium text-gray-700 mb-1.5">
                  公告标题
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="请输入公告标题"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  maxLength={200}
                />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-gray-700 mb-1.5">
                  公告内容
                </label>
                <textarea
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="请输入公告内容（支持多行）"
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent leading-relaxed"
                />
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="text-[14px] font-medium text-gray-700">显示在首页</p>
                  <p className="text-[12px] text-gray-500 mt-0.5">
                    开启后所有用户可在首页顶部看到此公告
                  </p>
                </div>
                <Switch checked={formActive} onCheckedChange={setFormActive} />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-gray-100 bg-gray-50">
              <Button
                variant="outline"
                onClick={() => setShowDialog(false)}
                disabled={saving}
                className="h-9"
              >
                取消
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="h-9 bg-[#3182ce] hover:bg-[#2c5282]"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                {saving ? '保存中...' : '保存'}
                <Check className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 删除确认 */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => !deleting && setDeleteConfirm(null)}
        >
          <div
            className="bg-white rounded-lg w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-gray-800">确认删除</h3>
                  <p className="text-[13px] text-gray-500 mt-0.5">
                    删除后无法恢复，确定要删除这条公告吗？
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-gray-100 bg-gray-50">
              <button
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
                className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleting}
                className="px-4 py-2 text-[14px] text-white bg-red-500 rounded-md hover:bg-red-600 disabled:opacity-50"
              >
                {deleting ? '删除中...' : '删除'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAnnouncementsPage;
