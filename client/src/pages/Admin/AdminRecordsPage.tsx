import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { admin } from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { usePageLoadTimer } from '@client/src/hooks/usePageLoadTimer';
import { resolveRecordResult } from '@client/src/utils/record-result-level';
import type { AdminUserItem, AssessmentRecord } from '@shared/api.interface';
import {
  Shield,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Trash2,
  FileText,
  Loader2,
  AlertTriangle,
  X,
  Settings,
  Users,
  Eye,
  ArrowLeft,
  Megaphone,
  BarChart3,
  ListTodo,
  Merge,
  Ticket,
} from 'lucide-react';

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

const AdminRecordsPage: React.FC = () => {
  usePageLoadTimer('admin/records');
  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();

  type ViewMode = 'users' | 'records' | 'all';
  const [viewMode, setViewMode] = useState<ViewMode>('users');
  const [currentUser, setCurrentUser] = useState<AdminUserItem | null>(null);

  // 用户列表状态
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersPage, setUsersPage] = useState(1);
  const [usersLoading, setUsersLoading] = useState(false);

  // 记录列表状态
  const [records, setRecords] = useState<AssessmentRecord[]>([]);
  const [recordsTotal, setRecordsTotal] = useState(0);
  const [recordsPage, setRecordsPage] = useState(1);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [selectedRecordIds, setSelectedRecordIds] = useState<string[]>([]);

  // 通用状态
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [batchDeleteConfirm, setBatchDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const fetchUsers = useCallback(async () => {
    if (!isAdmin) return;
    setUsersLoading(true);
    setError('');
    try {
      const result = await admin.listUsers(usersPage, PAGE_SIZE);
      setUsers(result.items);
      setUsersTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载用户列表失败', err);
      const axiosErr = err as { response?: { status?: number; data?: { error?: { message?: string } } } };
      if (axiosErr.response?.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
    } finally {
      setUsersLoading(false);
    }
  }, [isAdmin, usersPage, logout, navigate]);

  const fetchUserRecords = useCallback(async () => {
    if (!isAdmin || !currentUser) return;
    setRecordsLoading(true);
    setError('');
    try {
      const result = await admin.listUserAssessments(
        currentUser.id,
        recordsPage,
        PAGE_SIZE
      );
      setRecords(result.items);
      setRecordsTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载用户测评记录失败', err);
      const axiosErr = err as { response?: { status?: number; data?: { error?: { message?: string } } } };
      if (axiosErr.response?.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
    } finally {
      setRecordsLoading(false);
    }
  }, [isAdmin, currentUser, recordsPage, logout, navigate]);

  const fetchAllRecords = useCallback(async () => {
    if (!isAdmin) return;
    setRecordsLoading(true);
    setError('');
    try {
      const result = await admin.listAssessments(recordsPage, PAGE_SIZE);
      setRecords(result.items);
      setRecordsTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载全部测评记录失败', err);
      const axiosErr = err as { response?: { status?: number; data?: { error?: { message?: string } } } };
      if (axiosErr.response?.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
    } finally {
      setRecordsLoading(false);
    }
  }, [isAdmin, recordsPage, logout, navigate]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    if (viewMode === 'users') {
      fetchUsers();
    } else if (viewMode === 'records') {
      fetchUserRecords();
    } else if (viewMode === 'all') {
      fetchAllRecords();
    }
  }, [isAdmin, viewMode, navigate, fetchUsers, fetchUserRecords, fetchAllRecords]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const handleViewUserRecords = (user: AdminUserItem) => {
    setSelectedRecordIds([]);
    setCurrentUser(user);
    setRecordsPage(1);
    setViewMode('records');
  };

  const handleBackToUsers = () => {
    setSelectedRecordIds([]);
    setCurrentUser(null);
    setViewMode('users');
  };

  const handleViewAllRecords = () => {
    setSelectedRecordIds([]);
    setCurrentUser(null);
    setRecordsPage(1);
    setViewMode('all');
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await admin.deleteAssessment(id);
      setDeleteConfirm(null);
      if (records.length === 1 && recordsPage > 1) {
        setRecordsPage(recordsPage - 1);
      } else if (viewMode === 'all') {
        fetchAllRecords();
      } else {
        fetchUserRecords();
      }
    } catch (err: unknown) {
      logger.error('删除记录失败', err);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      setError(axiosErr.response?.data?.error?.message || '删除失败，请稍后重试');
    } finally {
      setDeleting(false);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedRecordIds.length === 0) return;
    setDeleting(true);
    const ids = [...selectedRecordIds];
    const failed: string[] = [];
    for (const id of ids) {
      try {
        await admin.deleteAssessment(id);
      } catch (err: unknown) {
        logger.error('批量删除记录失败', err);
        failed.push(id);
      }
    }
    setSelectedRecordIds(failed);
    setBatchDeleteConfirm(false);
    setDeleting(false);
    const remain = ids.length - failed.length;
    if (failed.length > 0) {
      setError(`已删除 ${remain} 条，${failed.length} 条删除失败，请重试`);
    }
    const lastPage = recordsPage;
    const remainingOnPage = records.length - remain;
    if (remainingOnPage <= 0 && lastPage > 1) {
      setRecordsPage(lastPage - 1);
    }
    if (viewMode === 'all') {
      fetchAllRecords();
    } else {
      fetchUserRecords();
    }
  };

  const usersTotalPages = Math.max(1, Math.ceil(usersTotal / PAGE_SIZE));
  const recordsTotalPages = Math.max(1, Math.ceil(recordsTotal / PAGE_SIZE));

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '1200px' }}>
        {/* 顶部标题栏 */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#3182ce' }}
            >
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 whitespace-nowrap">
                {viewMode === 'users'
                  ? '测评记录管理'
                  : viewMode === 'all'
                    ? '全部测评记录'
                    : `${currentUser?.username} 的测评记录`}
              </h1>
              <p className="text-[13px] text-gray-500">
                {viewMode === 'users'
                  ? `共 ${usersTotal} 位注册用户`
                  : `共 ${recordsTotal} 条记录`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 flex-1 min-w-0">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">数据看板</span>
            </button>
            <button
              onClick={() => navigate('/admin/announcements')}
              className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <Megaphone className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">公告管理</span>
            </button>
            <button
              onClick={() => navigate('/admin/tasks')}
              className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <ListTodo className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">测评任务</span>
            </button>
            <button
              onClick={() => navigate('/admin/assessment-codes')}
              className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <Ticket className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">测评码管理</span>
            </button>
            <button
              onClick={() => navigate('/admin/patients')}
              className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-[#3182ce] border border-[#3182ce] rounded-lg hover:bg-[#ebf8ff] transition-all"
            >
              <Users className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">患者管理</span>
            </button>
            <button
              onClick={() => navigate('/admin/settings')}
              className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">全局设置</span>
            </button>
            <button
              onClick={handleLogout}
              className="ml-1 flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] font-medium text-[#c53030] border border-[#f3c6c6] bg-[#fff8f8] rounded-lg hover:bg-[#fff1f1] hover:border-[#c53030] transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">退出登录</span>
            </button>
          </div>
        </div>

        {/* 返回按钮（记录列表视图显示） */}
        {viewMode !== 'users' && (
          <button
            onClick={handleBackToUsers}
            className="flex items-center gap-2 mb-4 text-[14px] text-gray-600 hover:text-[#3182ce] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回用户列表
          </button>
        )}

        {/* 错误提示 */}
        {error && (
          <div
            className="flex items-center justify-between p-4 rounded-lg mb-4"
            style={{ backgroundColor: '#fef2f2' }}
          >
            <div className="flex items-center gap-2" style={{ color: '#c53030' }}>
              <AlertTriangle className="w-5 h-5" />
              <span className="text-[14px]">{error}</span>
            </div>
            <button
              onClick={() => setError('')}
              className="text-gray-400 hover:text-gray-600"
              aria-label="关闭"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 用户列表视图 */}
        {viewMode === 'users' && (
          <div className="mb-4 flex items-center justify-between">
            <p className="text-[13px] text-gray-500">
              系统内的测评记录不依赖用户注册，可直接查看全部记录。
            </p>
            <button
              onClick={handleViewAllRecords}
              className="flex items-center gap-1 px-3 py-2 text-[13px] text-[#3182ce] border border-[#3182ce] rounded-lg hover:bg-[#ebf8ff] transition-colors whitespace-nowrap flex-shrink-0"
            >
              <FileText className="w-4 h-4" />
              查看全部测评记录
            </button>
          </div>
        )}
        {viewMode === 'users' && (
          <div
            className="bg-white rounded-lg overflow-hidden"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            {usersLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
                <span className="ml-3 text-gray-500">加载中...</span>
              </div>
            ) : users.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <Users className="w-12 h-12 mb-3 opacity-30" />
                <p className="text-[15px]">暂无注册用户</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-[14px]">
                    <thead>
                      <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">用户名</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">手机号</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">注册时间</th>
                        <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">测评次数</th>
                        <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user: AdminUserItem) => (
                        <tr
                          key={user.id}
                          className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3 text-gray-800 font-medium">
                            {user.username}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {user.phone || '-'}
                          </td>
                          <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                            {formatDateTime(user.createdAt)}
                          </td>
                          <td className="px-4 py-3 text-center text-gray-700 font-medium">
                            {user.assessmentCount}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center">
                              <button
                                onClick={() => handleViewUserRecords(user)}
                                className="flex items-center gap-1 text-[#3182ce] hover:text-[#2c5282] text-[14px] font-medium transition-colors"
                              >
                                <Eye className="w-4 h-4" />
                                查看记录
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* 分页 */}
                <div className="flex items-center justify-between px-4 py-4 border-t border-gray-100">
                  <div className="text-[13px] text-gray-500">
                    第 {usersPage} / {usersTotalPages} 页，共 {usersTotal} 位用户
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setUsersPage(Math.max(1, usersPage - 1))}
                      disabled={usersPage <= 1 || usersLoading}
                      className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      上一页
                    </button>
                    <button
                      onClick={() => setUsersPage(Math.min(usersTotalPages, usersPage + 1))}
                      disabled={usersPage >= usersTotalPages || usersLoading}
                      className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      下一页
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* 记录列表视图 */}
        {viewMode !== 'users' && (
          <div
            className="bg-white rounded-lg overflow-hidden"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            {recordsLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
                <span className="ml-3 text-gray-500">加载中...</span>
              </div>
            ) : records.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <FileText className="w-12 h-12 mb-3 opacity-30" />
                <p className="text-[15px]">暂无测评记录</p>
              </div>
            ) : (
              <>
                {/* 批量操作栏 */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-[13px] text-gray-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedRecordIds.length === records.length && records.length > 0}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          if (e.target.checked) {
                            setSelectedRecordIds(records.map((r: AssessmentRecord) => r.id));
                          } else {
                            setSelectedRecordIds([]);
                          }
                        }}
                        className="w-4 h-4 accent-blue-600"
                      />
                      全选（当前页 {records.length} 条）
                    </label>
                    <span className="text-[13px] text-gray-500">
                      已选 {selectedRecordIds.length} 条
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (selectedRecordIds.length === 0) return;
                        setBatchDeleteConfirm(true);
                      }}
                      disabled={selectedRecordIds.length === 0}
                      className="flex items-center gap-1 px-3 py-1.5 text-[13px] text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors hover:opacity-90"
                      style={{ backgroundColor: '#c53030' }}
                    >
                      <Trash2 className="w-4 h-4" />
                      批量删除
                    </button>
                    <button
                      onClick={() => {
                        if (selectedRecordIds.length < 2) {
                          return;
                        }
                        navigate(`/report/combined?ids=${selectedRecordIds.join(',')}&from=admin`);
                      }}
                      disabled={selectedRecordIds.length < 2}
                      className="flex items-center gap-1 px-3 py-1.5 text-[13px] bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Merge className="w-4 h-4" />
                      合并综合报告
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-[14px]" style={{ minWidth: '1100px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap w-10">
                          <input
                            type="checkbox"
                            checked={selectedRecordIds.length === records.length && records.length > 0}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              if (e.target.checked) {
                                setSelectedRecordIds(records.map((r: AssessmentRecord) => r.id));
                              } else {
                                setSelectedRecordIds([]);
                              }
                            }}
                            className="w-4 h-4 accent-blue-600"
                          />
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">姓名</th>
                         <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">性别</th>
                         <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">年龄</th>
                         <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">文化程度</th>
                         <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">婚姻状况</th>
                         <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">量表名称</th>
                        <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">总分</th>
                        <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">测评结果</th>
                        <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">测评时间</th>
                        <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((record: AssessmentRecord) => (
                        <tr
                          key={record.id}
                          className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3 text-center">
                            <input
                              type="checkbox"
                              checked={selectedRecordIds.includes(record.id)}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                if (e.target.checked) {
                                  setSelectedRecordIds([...selectedRecordIds, record.id]);
                                } else {
                                  setSelectedRecordIds(selectedRecordIds.filter((id: string) => id !== record.id));
                                }
                              }}
                              className="w-4 h-4 accent-blue-600"
                            />
                          </td>
                          <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                            {record.isAnonymous ? '匿名' : record.userName}
                          </td>
                          <td className="px-4 py-3 text-center text-gray-600 whitespace-nowrap">
                            {record.gender || '-'}
                          </td>
                           <td className="px-4 py-3 text-center text-gray-600 whitespace-nowrap">
                             {record.age || '-'}
                           </td>
                           <td className="px-4 py-3 text-center text-gray-600 whitespace-nowrap">
                             {record.education || '-'}
                           </td>
                           <td className="px-4 py-3 text-center text-gray-600 whitespace-nowrap">
                             {record.maritalStatus || '-'}
                           </td>
                           <td className="px-4 py-3 text-gray-800 font-medium">
                            {record.scaleName}
                          </td>
                          <td className="px-4 py-3 text-center text-gray-700 font-medium whitespace-nowrap">
                            {record.totalScore}
                          </td>
                          {(() => {
                            const level = resolveRecordResult(record).level;
                            return (
                              <td className="px-4 py-3 text-center font-medium" style={{ color: getLevelColor(level) }}>
                                {level}
                              </td>
                            );
                          })()}
                          <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                            {formatDateTime(record.createdAt)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center justify-center gap-3 whitespace-nowrap">
                              <button
                                onClick={() => navigate(`/admin/records/${record.id}`)}
                                className="text-[#3182ce] hover:text-[#2c5282] text-[14px] font-medium transition-colors whitespace-nowrap"
                              >
                                查看详情
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(record.id)}
                                className="text-[#c53030] hover:text-[#9b2c2c] text-[14px] font-medium transition-colors whitespace-nowrap"
                              >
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
                <div className="flex items-center justify-between px-4 py-4 border-t border-gray-100">
                  <div className="text-[13px] text-gray-500">
                    第 {recordsPage} / {recordsTotalPages} 页，共 {recordsTotal} 条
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
              </>
            )}
          </div>
        )}
      </div>

      {/* 删除确认弹窗 */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => !deleting && setDeleteConfirm(null)}
        >
          <div
            className="bg-white rounded-lg p-6 mx-4 w-full"
            style={{ maxWidth: '400px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-5">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: '#fef2f2' }}
              >
                <AlertTriangle className="w-5 h-5" style={{ color: '#c53030' }} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">确认删除</h3>
                <p className="text-[14px] text-gray-600">
                  确定要删除这条记录吗？删除后无法恢复。
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
                className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
              >
                取消
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleting}
                className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
                style={{ backgroundColor: '#c53030' }}
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    删除中...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    确认删除
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* 批量删除确认弹窗 */}
      {batchDeleteConfirm && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => !deleting && setBatchDeleteConfirm(false)}
        >
          <div
            className="bg-white rounded-lg p-6 mx-4 w-full"
            style={{ maxWidth: '420px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-5">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: '#fef2f2' }}
              >
                <AlertTriangle className="w-5 h-5" style={{ color: '#c53030' }} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">确认批量删除</h3>
                <p className="text-[14px] text-gray-600">
                  确定要删除选中的 {selectedRecordIds.length} 条测评记录吗？删除后无法恢复。
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setBatchDeleteConfirm(false)}
                disabled={deleting}
                className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
              >
                取消
              </button>
              <button
                onClick={handleBatchDelete}
                disabled={deleting}
                className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
                style={{ backgroundColor: '#c53030' }}
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    删除中...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    确认删除
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRecordsPage;
