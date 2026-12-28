import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { resolveShareUrl } from '@client/src/utils/share-url';
import { toast } from 'sonner';
import {
  listTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  listTaskRecords,
} from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { Button } from '@client/src/components/ui/button';
import { Switch } from '@client/src/components/ui/switch';
import { Badge } from '@client/src/components/ui/badge';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  ClipboardList,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Eye,
  Copy,
  ChevronLeft,
  ChevronRight,
  FileText,
  Megaphone,
  BarChart3,
  ListChecks,
  Download,
  QrCode,
  Ticket,
} from 'lucide-react';
import { scales, SCALE_CATEGORIES, isPlaceholderScale } from '@client/src/data/scales';
import { QRCodeCanvas } from 'qrcode.react';
import { listTaskParticipants, deleteTaskParticipant } from '@client/src/api/index';
import type {
  AssessmentTask,
  TaskParticipantItem,
} from '@shared/api.interface';

const PAGE_SIZE = 10;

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

const getLevelColor = (level: string): string => {
  if (level.includes('阴性') || level.includes('无') || level.includes('正常') || level.includes('良好')) {
    return '#2f855a';
  }
  if (level.includes('轻度') || level.includes('中等') || level.includes('中度') || level.includes('可能')) {
    return '#dd6b20';
  }
  if (level.includes('重度') || level.includes('严重') || level.includes('阳性') || level.includes('高') || level.includes('极重')) {
    return '#c53030';
  }
  return '#3182ce';
};

const AdminTasksPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();

  // 视图：list | detail
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // 列表状态
  const [tasks, setTasks] = useState<AssessmentTask[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 详情状态
  const [taskDetail, setTaskDetail] = useState<AssessmentTask | null>(null);
  const [taskParticipants, setTaskParticipants] = useState<TaskParticipantItem[]>([]);
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [recordsPage, setRecordsPage] = useState(1);
  const [detailLoading, setDetailLoading] = useState(false);
  const [recordsLoading, setRecordsLoading] = useState(false);

  // 弹窗状态
  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formScaleKeys, setFormScaleKeys] = useState<string[]>([]);
  const [formRequireInfo, setFormRequireInfo] = useState(true);
  const [formIsActive, setFormIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // 删除确认
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // 参与者删除确认
  const [deleteParticipantKey, setDeleteParticipantKey] = useState<string | null>(null);
  const [deletingParticipant, setDeletingParticipant] = useState(false);

  const adminToken = typeof window !== 'undefined' ? localStorage.getItem('admin_token') || '' : '';

  const fetchList = useCallback(async () => {
    if (!isAdmin || !adminToken) return;
    setLoading(true);
    setError('');
    try {
      const result = await listTasks({ page, pageSize: PAGE_SIZE }, adminToken);
      setTasks(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载任务列表失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, page, adminToken, logout, navigate]);

  const fetchDetail = useCallback(async () => {
    if (!isAdmin || !selectedTaskId || !adminToken) return;
    setDetailLoading(true);
    try {
      const task = await getTask(selectedTaskId, adminToken);
      setTaskDetail(task);
    } catch (err: unknown) {
      logger.error('加载任务详情失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      toast.error(axiosErr.response?.data?.error?.message || '加载任务详情失败');
    } finally {
      setDetailLoading(false);
    }
  }, [isAdmin, selectedTaskId, adminToken, logout, navigate]);

  const fetchTaskRecords = useCallback(async () => {
    if (!isAdmin || !selectedTaskId || !adminToken) return;
    setRecordsLoading(true);
    try {
      const result = await listTaskParticipants(
        selectedTaskId,
        { page: recordsPage, pageSize: PAGE_SIZE },
        adminToken
      );
      setTaskParticipants(result.items);
      setRecordsTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载任务参与记录失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '加载任务记录失败');
    } finally {
      setRecordsLoading(false);
    }
  }, [isAdmin, selectedTaskId, recordsPage, adminToken]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    if (viewMode === 'list') {
      void fetchList();
    } else if (viewMode === 'detail') {
      void fetchDetail();
      void fetchTaskRecords();
    }
  }, [isAdmin, viewMode, navigate, fetchList, fetchDetail, fetchTaskRecords]);

  const handleViewDetail = (id: string) => {
    setSelectedTaskId(id);
    setRecordsPage(1);
    setTaskDetail(null);
    setTaskParticipants([]);
    setViewMode('detail');
  };

  const handleBackToList = () => {
    setSelectedTaskId(null);
    setTaskDetail(null);
    setTaskParticipants([]);
    setViewMode('list');
  };

  const handleViewReport = (item: TaskParticipantItem) => {
    if (!selectedTaskId) return;
    navigate(`/admin/tasks/${selectedTaskId}/records/${encodeURIComponent(item.participantKey)}`);
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormName('');
    setFormDescription('');
    setFormScaleKeys([]);
    setFormRequireInfo(true);
    setFormIsActive(true);
    setFormError('');
    setShowDialog(true);
  };

  const handleOpenEdit = (task: AssessmentTask) => {
    setEditingId(task.id);
    setFormName(task.name);
    setFormDescription(task.description);
    setFormScaleKeys([...task.scaleKeys]);
    setFormRequireInfo(task.requireInfo);
    setFormIsActive(task.isActive);
    setFormError('');
    setShowDialog(true);
  };

  const handleScaleToggle = (scaleKey: string, checked: boolean) => {
    if (checked) {
      setFormScaleKeys((prev) => [...prev, scaleKey]);
    } else {
      setFormScaleKeys((prev) => prev.filter((k) => k !== scaleKey));
    }
  };

  const handleSave = async () => {
    if (!adminToken) return;
    if (!formName.trim()) {
      setFormError('请输入任务名称');
      return;
    }
    if (formScaleKeys.length === 0) {
      setFormError('请至少选择一个量表');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      if (editingId) {
        await updateTask(
          editingId,
          {
            name: formName.trim(),
            description: formDescription,
            scaleKeys: formScaleKeys,
            requireInfo: formRequireInfo,
            isActive: formIsActive,
          },
          adminToken
        );
        toast.success('任务已更新');
        if (viewMode === 'detail' && selectedTaskId === editingId) {
          void fetchDetail();
        }
      } else {
        const newTask = await createTask(
          {
            name: formName.trim(),
            description: formDescription,
            scaleKeys: formScaleKeys,
            requireInfo: formRequireInfo,
            isActive: formIsActive,
          },
          adminToken
        );
        toast.success('任务已创建');
        setShowDialog(false);
        setSelectedTaskId(newTask.id);
        setViewMode('detail');
        void fetchList();
      }
    } catch (err: unknown) {
      logger.error('保存任务失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setFormError(axiosErr.response?.data?.error?.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!adminToken) return;
    setDeleting(true);
    try {
      await deleteTask(id, adminToken);
      toast.success('任务已删除');
      setDeleteConfirm(null);
      if (viewMode === 'detail' && selectedTaskId === id) {
        handleBackToList();
      } else {
        if (tasks.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          void fetchList();
        }
      }
    } catch (err: unknown) {
      logger.error('删除任务失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '删除失败');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteParticipant = async (participantKey: string) => {
    if (!adminToken || !selectedTaskId) return;
    setDeletingParticipant(true);
    try {
      await deleteTaskParticipant(selectedTaskId, participantKey, adminToken);
      toast.success('该参与者记录已删除');
      setDeleteParticipantKey(null);
      if (taskParticipants.length === 1 && recordsPage > 1) {
        setRecordsPage(recordsPage - 1);
      } else {
        void fetchTaskRecords();
      }
    } catch (err: unknown) {
      logger.error('删除参与者记录失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      toast.error(axiosErr.response?.data?.error?.message || '删除失败');
    } finally {
      setDeletingParticipant(false);
    }
  };

  const handleCopyLink = () => {
    if (!taskDetail) return;
    const shareUrl = resolveShareUrl(`/task/${taskDetail.id}`);
    void navigator.clipboard.writeText(shareUrl).then(() => {
      toast.success('链接已复制');
    }).catch(() => {
      toast.error('复制失败，请手动复制');
    });
  };

  const handleDownloadQR = () => {
    if (!taskDetail) return;
    const canvas = document.getElementById(`qr-${taskDetail.id}`) as HTMLCanvasElement | null;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `task-${taskDetail.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const recordsTotalPages = Math.max(1, Math.ceil(recordsTotal / PAGE_SIZE));

  if (!isAdmin) return null;

  const getShareUrl = (): string => {
    if (!taskDetail) return '';
    return resolveShareUrl(`/task/${taskDetail.id}`);
  };

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '1280px' }}>
        {/* 顶部 */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#3182ce' }}
            >
              <ClipboardList className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 whitespace-nowrap">
                {viewMode === 'list' ? '测评任务管理' : '任务详情'}
              </h1>
              <p className="text-[13px] text-gray-500">
                {viewMode === 'list'
                  ? `共 ${total} 个任务`
                  : taskDetail?.name || '加载中...'}
              </p>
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
              onClick={() => navigate('/admin/announcements')}
              variant="outline"
              className="h-9"
            >
              <Megaphone className="w-4 h-4 mr-1" />
              <span className="hidden md:inline whitespace-nowrap">公告管理</span>
            </Button>
            <Button
              onClick={() => navigate('/admin/assessment-codes')}
              variant="outline"
              className="h-9"
            >
              <Ticket className="w-4 h-4 mr-1" />
              <span className="hidden md:inline whitespace-nowrap">测评码管理</span>
            </Button>
            {viewMode === 'list' && (
              <Button
                onClick={handleOpenCreate}
                className="h-9 bg-[#3182ce] hover:bg-[#2c5282]"
              >
                <Plus className="w-4 h-4 mr-1" />
                新建任务
              </Button>
            )}
          </div>
        </div>

        {/* 返回按钮（详情视图） */}
        {viewMode === 'detail' && (
          <button
            onClick={handleBackToList}
            className="flex items-center gap-2 mb-4 text-[14px] text-gray-600 hover:text-[#3182ce] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回任务列表
          </button>
        )}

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

        {/* 列表视图 */}
        {viewMode === 'list' && (
          <div
            className="bg-white rounded-lg overflow-hidden"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
                <span className="ml-3 text-gray-500">加载中...</span>
              </div>
            ) : tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-[#718096]">
                <ClipboardList className="w-12 h-12 mb-3 text-gray-300" />
                <p className="text-base">暂无任务</p>
                <p className="text-sm text-gray-400 mt-1">点击右上角"新建任务"开始创建</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-[14px]">
                    <thead>
                      <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">任务名称</th>
                        <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">量表数量</th>
                        <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">参与人数</th>
                        <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">状态</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">创建时间</th>
                        <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tasks.map((task) => (
                        <tr
                          key={task.id}
                          className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3 text-gray-800 font-medium">
                            {task.name}
                          </td>
                          <td className="px-4 py-3 text-center text-gray-700 font-medium">
                            {task.scaleKeys.length}
                          </td>
                          <td className="px-4 py-3 text-center text-gray-700 font-medium">
                            {task.participantCount ?? 0}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center">
                              <Badge
                                variant={task.isActive ? 'default' : 'secondary'}
                                style={task.isActive ? { backgroundColor: '#c6f6d5', color: '#22543d', border: 'none' } : { backgroundColor: '#edf2f7', color: '#4a5568', border: 'none' }}
                              >
                                {task.isActive ? '启用' : '停用'}
                              </Badge>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                            {formatDateTime(task.createdAt)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center gap-3">
                              <button
                                onClick={() => handleViewDetail(task.id)}
                                className="flex items-center gap-1 text-[#3182ce] hover:text-[#2c5282] text-[14px] font-medium transition-colors"
                              >
                                <Eye className="w-4 h-4" />
                                详情
                              </button>
                              <button
                                onClick={() => handleOpenEdit(task)}
                                className="flex items-center gap-1 text-[#38a169] hover:text-[#276749] text-[14px] font-medium transition-colors"
                              >
                                <Pencil className="w-4 h-4" />
                                编辑
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(task.id)}
                                className="flex items-center gap-1 text-[#c53030] hover:text-[#9b2c2c] text-[14px] font-medium transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                                删除
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* 分页 */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-4 py-4 border-t border-gray-100">
                    <div className="text-[13px] text-gray-500">
                      第 {page} / {totalPages} 页，共 {total} 条
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page <= 1 || loading}
                        className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        上一页
                      </button>
                      <button
                        onClick={() => setPage(Math.min(totalPages, page + 1))}
                        disabled={page >= totalPages || loading}
                        className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        下一页
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* 详情视图 */}
        {viewMode === 'detail' && (
          <div className="space-y-4">
            {/* 任务基本信息 */}
            <div
              className="bg-white rounded-lg p-5 md:p-6"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              {detailLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#3182ce' }} />
                </div>
              ) : taskDetail ? (
                <>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h2 className="text-lg font-bold text-gray-800">{taskDetail.name}</h2>
                        <Badge
                          variant={taskDetail.isActive ? 'default' : 'secondary'}
                          style={taskDetail.isActive ? { backgroundColor: '#c6f6d5', color: '#22543d', border: 'none' } : { backgroundColor: '#edf2f7', color: '#4a5568', border: 'none' }}
                        >
                          {taskDetail.isActive ? '启用' : '停用'}
                        </Badge>
                      </div>
                      <p className="text-[14px] text-gray-600 leading-relaxed">
                        {taskDetail.description || '（无描述）'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenEdit(taskDetail)}
                        className="h-8"
                      >
                        <Pencil className="w-4 h-4 mr-1" />
                        编辑
                      </Button>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4 mb-4">
                    <div className="text-[13px] text-gray-500 mb-2">包含量表（{taskDetail.scaleKeys.length} 个）</div>
                    <div className="flex flex-wrap gap-2">
                      {taskDetail.scaleKeys.map((key) => (
                        <Badge key={key} variant="secondary" style={{ backgroundColor: '#ebf8ff', color: '#3182ce', border: 'none' }}>
                          {scales[key]?.name || key}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-[13px] text-gray-500 border-t border-gray-100 pt-4">
                    <span>要求填写基本信息：{taskDetail.requireInfo ? '是' : '否'}</span>
                    <span>创建时间：{formatDateTime(taskDetail.createdAt)}</span>
                  </div>
                </>
              ) : null}
            </div>

            {/* 分享链接与二维码 */}
            {taskDetail && (
              <div
                className="bg-white rounded-lg p-5 md:p-6"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <ListChecks className="w-5 h-5" style={{ color: '#3182ce' }} />
                  <h3 className="text-[15px] font-semibold text-gray-800">分享与二维码</h3>
                </div>
                <div className="flex flex-col md:flex-row gap-5 items-start">
                  <div className="flex-1 w-full space-y-3">
                    <div>
                      <p className="text-[13px] text-gray-500 mb-2">任务链接</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-[13px] text-gray-700 font-mono truncate">
                          {getShareUrl()}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCopyLink}
                          className="h-9 flex-shrink-0"
                        >
                          <Copy className="w-4 h-4 mr-1" />
                          复制链接
                        </Button>
                      </div>
                    </div>
                    <div className="text-[13px] text-gray-500 leading-relaxed">
                      将链接或二维码分享给他人，对方扫码或打开链接即可参与测评。
                      {!taskDetail.isActive && (
                        <span className="block mt-1 text-amber-600">⚠ 当前任务已停用，扫码后将提示任务不可用。</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-3 w-full md:w-auto md:min-w-[220px]">
                    <div
                      className="bg-white border border-gray-200 rounded-lg flex items-center justify-center overflow-hidden"
                      style={{ width: '200px', height: '200px', padding: '12px' }}
                    >
                      {taskDetail.isActive ? (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <QRCodeCanvas
                            id={`qr-${taskDetail.id}`}
                            value={getShareUrl()}
                            size={176}
                            level="H"
                            includeMargin={false}
                            fgColor="#1a202c"
                            style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto' }}
                          />
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-center">
                          <QrCode className="w-12 h-12 text-gray-300" />
                          <p className="text-[12px] text-gray-400 mt-2">任务已停用</p>
                        </div>
                      )}
                    </div>
                    {taskDetail.isActive && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownloadQR}
                        className="h-9 w-full max-w-[200px]"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        下载二维码
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 参与记录 */}
            <div
              className="bg-white rounded-lg overflow-hidden"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="text-[15px] font-semibold text-gray-800">参与记录</h3>
                <p className="text-[12px] text-gray-500 mt-0.5">共 {recordsTotal} 位参与者</p>
              </div>
              {recordsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#3182ce' }} />
                  <span className="ml-3 text-gray-500 text-[14px]">加载中...</span>
                </div>
              ) : taskParticipants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-[#718096]">
                  <FileText className="w-10 h-10 mb-2 text-gray-300" />
                  <p className="text-[14px]">暂无参与记录</p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[14px]">
                      <thead>
                         <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                           <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">序号</th>
                           <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">姓名</th>
                           <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">性别 / 年龄</th>
                           <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">完成进度</th>
                           <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">状态</th>
                           <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">完成时间</th>
                           <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">操作</th>
                         </tr>
                      </thead>
                      <tbody>
                        {taskParticipants.map((item, index) => (
                          <tr
                            key={item.participantKey}
                            className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-4 py-3 text-center text-gray-600">
                              {(recordsPage - 1) * PAGE_SIZE + index + 1}
                            </td>
                            <td className="px-4 py-3 text-gray-800 font-medium">
                              {item.userName || '-'}
                            </td>
                            <td className="px-4 py-3 text-gray-700">
                              {item.gender || '-'} / {item.age || '-'}
                            </td>
                            <td className="px-4 py-3 text-center text-gray-700">
                              <span className="font-medium">{item.scaleCount}</span>
                              <span className="text-gray-400"> / {item.totalScales}</span>
                              <span className="ml-2 text-[12px] text-gray-500">
                                ({item.completedScales.slice(0, 3).join('、')}{item.completedScales.length > 3 ? '...' : ''})
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span
                                className="inline-block px-2 py-0.5 text-[12px] rounded-full"
                                style={{
                                  backgroundColor: item.status === 'completed' ? '#e8f5e9' : '#fff3e0',
                                  color: item.status === 'completed' ? '#2e7d32' : '#e65100',
                                }}
                              >
                                {item.status === 'completed' ? '已完成' : '进行中'}
                              </span>
                            </td>
                             <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                               {formatDateTime(item.latestSubmitAt)}
                             </td>
                             <td className="px-4 py-3 text-center">
                               <div className="flex items-center justify-center gap-2">
                                 <Button
                                   variant="outline"
                                   size="sm"
                                   onClick={() => handleViewReport(item)}
                                   className="h-7 text-xs"
                                 >
                                   <FileText className="w-3.5 h-3.5 mr-1" />
                                   查看综合报告
                                 </Button>
                                 <Button
                                   variant="outline"
                                   size="sm"
                                   onClick={() => setDeleteParticipantKey(item.participantKey)}
                                   className="h-7 text-xs border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600"
                                 >
                                   <Trash2 className="w-3.5 h-3.5 mr-1" />
                                   删除
                                 </Button>
                               </div>
                             </td>
                           </tr>
                         ))}
                      </tbody>
                    </table>
                  </div>

                  {/* 分页 */}
                  {recordsTotalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                      <div className="text-[13px] text-gray-500">
                        第 {recordsPage} / {recordsTotalPages} 页
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setRecordsPage(Math.max(1, recordsPage - 1))}
                          disabled={recordsPage <= 1 || recordsLoading}
                          className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          上一页
                        </button>
                        <button
                          onClick={() => setRecordsPage(Math.min(recordsTotalPages, recordsPage + 1))}
                          disabled={recordsPage >= recordsTotalPages || recordsLoading}
                          className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          下一页
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 新建/编辑弹窗 */}
      {showDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => !saving && setShowDialog(false)}
        >
          <div
            className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
              <h2 className="text-[16px] font-semibold text-gray-800">
                {editingId ? '编辑任务' : '新建任务'}
              </h2>
              <button
                onClick={() => setShowDialog(false)}
                className="p-1 text-gray-400 hover:text-gray-600"
                aria-label="关闭"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              {formError && (
                <div
                  className="flex items-center gap-2 p-3 rounded-md text-[13px]"
                  style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
                >
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-[14px] font-medium text-gray-700 mb-1.5">
                  任务名称 <span style={{ color: '#c53030' }}>*</span>
                </label>
                <Input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="请输入任务名称"
                  maxLength={100}
                />
              </div>

              <div>
                <label className="block text-[14px] font-medium text-gray-700 mb-1.5">
                  任务描述
                </label>
                <Textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="请输入任务描述（可选）"
                  rows={3}
                  className=""
                />
              </div>

              <div>
                <label className="block text-[14px] font-medium text-gray-700 mb-2">
                  选择量表 <span style={{ color: '#c53030' }}>*</span>
                </label>
                <div className="border border-gray-200 rounded-md max-h-64 overflow-y-auto p-3 space-y-4">
                  {SCALE_CATEGORIES.map((cat) => {
                    const categoryScales = Object.values(scales).filter(
                      (s) => s.category === cat.key && !isPlaceholderScale(s.key)
                    );
                    if (categoryScales.length === 0) return null;
                    const allChecked = categoryScales.every((s) =>
                      formScaleKeys.includes(s.key)
                    );
                    return (
                      <div key={cat.key}>
                        <div className="flex items-center gap-2 mb-2">
                          <Checkbox
                            checked={allChecked}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                const newKeys = [...formScaleKeys];
                                categoryScales.forEach((s) => {
                                  if (!newKeys.includes(s.key)) newKeys.push(s.key);
                                });
                                setFormScaleKeys(newKeys);
                              } else {
                                setFormScaleKeys((prev) =>
                                  prev.filter((k) => !categoryScales.some((s) => s.key === k))
                                );
                              }
                            }}
                          />
                          <span className="text-[13px] font-medium text-gray-700">
                            {cat.name}
                          </span>
                          <span className="text-[12px] text-gray-400">
                            ({categoryScales.length}个)
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 ml-6">
                          {categoryScales.map((scale) => (
                            <label
                              key={scale.key}
                              className="flex items-start gap-2 p-2 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
                            >
                              <Checkbox
                                checked={formScaleKeys.includes(scale.key)}
                                onCheckedChange={(checked) =>
                                  handleScaleToggle(scale.key, !!checked)
                                }
                                className="mt-0.5"
                              />
                              <span className="text-[12px] text-gray-700 leading-relaxed">
                                {scale.name}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[12px] text-gray-500 mt-1.5">
                  已选择 {formScaleKeys.length} 个量表
                </p>
              </div>

              <div className="flex items-center justify-between py-2 border-t border-gray-100">
                <div>
                  <p className="text-[14px] font-medium text-gray-700">要求填写基本信息</p>
                  <p className="text-[12px] text-gray-500 mt-0.5">
                    开启后用户需要填写姓名、性别、年龄等基本信息
                  </p>
                </div>
                <Switch checked={formRequireInfo} onCheckedChange={setFormRequireInfo} />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="text-[14px] font-medium text-gray-700">启用任务</p>
                  <p className="text-[12px] text-gray-500 mt-0.5">
                    关闭后任务链接将无法访问
                  </p>
                </div>
                <Switch checked={formIsActive} onCheckedChange={setFormIsActive} />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0">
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
                    删除后无法恢复，确定要删除这个任务吗？相关测评记录也会一并删除。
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

      {/* 参与者删除确认 */}
      {deleteParticipantKey && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => !deletingParticipant && setDeleteParticipantKey(null)}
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
                    确定删除该参与者的所有测评记录吗？删除后不可恢复。
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-gray-100 bg-gray-50">
              <button
                onClick={() => setDeleteParticipantKey(null)}
                disabled={deletingParticipant}
                className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={() => handleDeleteParticipant(deleteParticipantKey)}
                disabled={deletingParticipant}
                className="px-4 py-2 text-[14px] text-white bg-red-500 rounded-md hover:bg-red-600 disabled:opacity-50"
              >
                {deletingParticipant ? '删除中...' : '删除'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTasksPage;
