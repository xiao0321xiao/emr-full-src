import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import * as hisApi from '@client/src/api/his';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import type { PatientItem } from '@shared/api.interface';
import {
  Shield,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Users,
  Loader2,
  AlertTriangle,
  X,
  Settings,
  FileText,
  Search,
  Megaphone,
  BarChart3,
  ListTodo,
  UserX,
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

const getPatientTypeLabel = (type: string): string => {
  if (type === 'outpatient') return '门诊';
  if (type === 'inpatient') return '住院';
  return type || '-';
};

const getStatusLabel = (status: string): string => {
  if (status === 'active') return '正常';
  if (status === 'inactive') return '已停用';
  return status || '-';
};

const AdminPatientManagePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();

  // 筛选条件
  const [keyword, setKeyword] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [patientType, setPatientType] = useState<'outpatient' | 'inpatient' | ''>('');
  const [status, setStatus] = useState<'active' | 'inactive' | ''>('');

  // 列表状态
  const [patients, setPatients] = useState<PatientItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // 删除状态
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const fetchPatients = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const result = await hisApi.listPatients({
        page,
        pageSize: PAGE_SIZE,
        keyword: searchKeyword || undefined,
        patientType: patientType || undefined,
        status: status || undefined,
      });
      setPatients(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载患者列表失败', err);
      const axiosErr = err as { response?: { status?: number; data?: { error?: { message?: string } } } };
      if (axiosErr.response?.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, page, searchKeyword, patientType, status, logout, navigate]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    fetchPatients();
  }, [isAdmin, navigate, fetchPatients]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const handleSearch = () => {
    setPage(1);
    setSearchKeyword(keyword.trim());
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handlePatientTypeChange = (value: string) => {
    setPage(1);
    setPatientType(value as 'outpatient' | 'inpatient' | '');
  };

  const handleStatusChange = (value: string) => {
    setPage(1);
    setStatus(value as 'active' | 'inactive' | '');
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await hisApi.deletePatient(id);
      setDeleteConfirm(null);
      toast.success('删除成功');
      if (patients.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        fetchPatients();
      }
    } catch (err: unknown) {
      logger.error('删除患者失败', err);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      setError(axiosErr.response?.data?.error?.message || '删除失败，请稍后重试');
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '1200px' }}>
        {/* 顶部标题栏 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#3182ce' }}
            >
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 whitespace-nowrap">患者管理</h1>
              <p className="text-[13px] text-gray-500">共 {total} 位患者</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="flex items-center gap-2 px-4 py-2 whitespace-nowrap flex-shrink-0 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">数据看板</span>
            </button>
            <button
              onClick={() => navigate('/admin/records')}
              className="flex items-center gap-2 px-4 py-2 whitespace-nowrap flex-shrink-0 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">测评记录</span>
            </button>
            <button
              onClick={() => navigate('/admin/announcements')}
              className="flex items-center gap-2 px-4 py-2 whitespace-nowrap flex-shrink-0 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <Megaphone className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">公告管理</span>
            </button>
            <button
              onClick={() => navigate('/admin/tasks')}
              className="flex items-center gap-2 px-4 py-2 whitespace-nowrap flex-shrink-0 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <ListTodo className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">测评任务</span>
            </button>
            <button
              onClick={() => navigate('/admin/settings')}
              className="flex items-center gap-2 px-4 py-2 whitespace-nowrap flex-shrink-0 text-[14px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">全局设置</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 whitespace-nowrap flex-shrink-0 text-[14px] text-gray-600 hover:text-[#c53030] border border-gray-300 rounded-lg hover:border-[#c53030] transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">退出登录</span>
            </button>
          </div>
        </div>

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

        {/* 筛选栏 */}
        <div
          className="bg-white rounded-lg p-4 mb-4"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
          <div className="flex flex-wrap items-center gap-3">
            {/* 搜索框 */}
            <div className="flex items-center gap-2 flex-1 min-w-[240px] max-w-md">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="搜索姓名 / 电话 / 病历号"
                  className="w-full pl-10 pr-4 py-2 text-[14px] border border-gray-300 rounded-lg focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce] transition-all"
                />
              </div>
              <button
                onClick={handleSearch}
                className="flex items-center gap-2 px-4 py-2 whitespace-nowrap flex-shrink-0 text-[14px] text-white rounded-lg transition-all hover:opacity-90"
                style={{ backgroundColor: '#3182ce' }}
              >
                <Search className="w-4 h-4" />
                搜索
              </button>
            </div>

            {/* 患者类型筛选 */}
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-gray-600 whitespace-nowrap">患者类型：</span>
              <select
                value={patientType}
                onChange={(e) => handlePatientTypeChange(e.target.value)}
                className="px-3 py-2 text-[14px] border border-gray-300 rounded-lg focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce] transition-all bg-white"
              >
                <option value="">全部</option>
                <option value="outpatient">门诊</option>
                <option value="inpatient">住院</option>
              </select>
            </div>

            {/* 状态筛选 */}
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-gray-600 whitespace-nowrap">状态：</span>
              <select
                value={status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="px-3 py-2 text-[14px] border border-gray-300 rounded-lg focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce] transition-all bg-white"
              >
                <option value="">全部</option>
                <option value="active">正常</option>
                <option value="inactive">已停用</option>
              </select>
            </div>
          </div>
        </div>

        {/* 患者列表表格 */}
        <div
          className="bg-white rounded-lg overflow-hidden"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : patients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <UserX className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-[15px]">暂无患者数据</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-[14px]">
                  <thead>
                    <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">病历号</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">姓名</th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">性别</th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">年龄</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">电话</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">身份证号</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">科室</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">诊断</th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">患者类型</th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">状态</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">创建时间</th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patients.map((patient: PatientItem) => (
                      <tr
                        key={patient.id}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 text-gray-800 font-medium whitespace-nowrap">
                          {patient.patientNo}
                        </td>
                        <td className="px-4 py-3 text-gray-800">
                          {patient.name}
                        </td>
                        <td className="px-4 py-3 text-center text-gray-600">
                          {patient.gender || '-'}
                        </td>
                        <td className="px-4 py-3 text-center text-gray-600">
                          {patient.age || '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                          {patient.phone || '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                          {patient.idCard || '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {patient.department || '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-600 max-w-[160px]">
                          <span className="block truncate" title={patient.diagnosis}>
                            {patient.diagnosis || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className="inline-block px-2 py-0.5 text-[12px] rounded-full"
                            style={{
                              backgroundColor: patient.patientType === 'inpatient' ? '#ebf8ff' : '#f0fff4',
                              color: patient.patientType === 'inpatient' ? '#2b6cb0' : '#2f855a',
                            }}
                          >
                            {getPatientTypeLabel(patient.patientType || '')}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className="inline-block px-2 py-0.5 text-[12px] rounded-full"
                            style={{
                              backgroundColor: patient.status === 'active' ? '#f0fff4' : '#fed7d7',
                              color: patient.status === 'active' ? '#2f855a' : '#c53030',
                            }}
                          >
                            {getStatusLabel(patient.status || '')}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                          {formatDateTime(patient.createdAt || '')}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center">
                            <button
                              onClick={() => setDeleteConfirm(patient.id)}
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
              <div className="flex items-center justify-between px-4 py-4 border-t border-gray-100">
                <div className="text-[13px] text-gray-500">
                  第 {page} / {totalPages} 页，共 {total} 位患者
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
            </>
          )}
        </div>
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
                  确定要删除这位患者吗？删除后无法恢复。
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
                className="flex items-center gap-2 px-4 py-2 whitespace-nowrap flex-shrink-0 text-[14px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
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

export default AdminPatientManagePage;
