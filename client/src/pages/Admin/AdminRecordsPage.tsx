import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { adminListAssessments, adminDeleteAssessment } from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { scales } from '@client/src/data/scales';
import type { AssessmentRecord } from '@shared/api.interface';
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
  Download,
} from 'lucide-react';

const PAGE_SIZE = 20;

const formatDateTime = (dateStr: string): string => {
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
  return '#2b6cb0';
};

const AdminRecordsPage: React.FC = () => {
  const [records, setRecords] = useState<AssessmentRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [scaleFilter, setScaleFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();

  const fetchRecords = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const result = await adminListAssessments(
        page,
        PAGE_SIZE,
        scaleFilter || undefined
      );
      setRecords(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载测评记录失败', err);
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
  }, [isAdmin, page, scaleFilter, logout, navigate]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    fetchRecords();
  }, [isAdmin, navigate, fetchRecords]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await adminDeleteAssessment(id);
      setDeleteConfirm(null);
      // 刷新列表
      if (records.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        fetchRecords();
      }
    } catch (err: unknown) {
      logger.error('删除记录失败', err);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      setError(axiosErr.response?.data?.error?.message || '删除失败，请稍后重试');
    } finally {
      setDeleting(false);
    }
  };

  const handleScaleChange = (value: string) => {
    setScaleFilter(value);
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleExportCSV = () => {
    if (records.length === 0) return;
    const headers = ['姓名', '性别', '年龄', '量表名称', '总分', '结果等级', '测评时间'];
    const rows = records.map((r: AssessmentRecord) => [
      r.isAnonymous ? '匿名' : r.userName,
      r.gender || '-',
      r.age || '-',
      r.scaleName,
      String(r.totalScore),
      r.resultLevel,
      formatDateTime(r.createdAt),
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const bom = '\uFEFF';
    const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `测评记录_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!isAdmin) return null;

  const scaleOptions = Object.entries(scales).map(([key, cfg]) => ({
    key,
    name: cfg.name,
  }));

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '960px' }}>
        {/* 顶部标题栏 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#2b6cb0' }}
            >
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800">
                测评记录管理
              </h1>
              <p className="text-[13px] text-gray-500">共 {total} 条记录</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/admin/settings')}
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#2b6cb0] border border-gray-300 rounded-lg hover:border-[#2b6cb0] transition-all"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden md:inline">全局设置</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-[14px] text-gray-600 hover:text-[#c53030] border border-gray-300 rounded-lg hover:border-[#c53030] transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">退出登录</span>
            </button>
          </div>
        </div>

        {/* 筛选区 */}
        <div
          className="bg-white rounded-lg p-5 mb-4"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
            <div className="flex flex-wrap items-center justify-between gap-4">
             <div className="flex items-center gap-2">
               <label className="text-[14px] text-gray-600 whitespace-nowrap">量表：</label>
               <select
                 value={scaleFilter}
                 onChange={(e) => handleScaleChange(e.target.value)}
                 className="px-3 py-2 border border-gray-300 rounded-lg text-[14px] bg-white focus:outline-none focus:ring-2 focus:ring-[#2b6cb0] focus:border-transparent min-w-[200px]"
               >
                 <option value="">全部量表</option>
                 {scaleOptions.map((opt) => (
                   <option key={opt.key} value={opt.key}>
                     {opt.name}
                   </option>
                 ))}
               </select>
             </div>
             <button
               onClick={handleExportCSV}
               disabled={records.length === 0 || loading}
               className="flex items-center gap-2 px-4 py-2 text-[14px] text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:opacity-90"
               style={{ backgroundColor: '#2b6cb0' }}
             >
               <Download className="w-4 h-4" />
               导出CSV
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

        {/* 记录列表 */}
        <div
          className="bg-white rounded-lg overflow-hidden"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#2b6cb0' }} />
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : records.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <FileText className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-[15px]">暂无测评记录</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-[14px]">
                  <thead>
                     <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                       <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">姓名</th>
                       <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">性别</th>
                       <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">年龄</th>
                       <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">量表名称</th>
                       <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">总分</th>
                       <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">结果等级</th>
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
                         <td className="px-4 py-3 text-gray-700">
                           {record.isAnonymous ? '匿名' : record.userName}
                         </td>
                         <td className="px-4 py-3 text-center text-gray-600">
                           {record.gender || '-'}
                         </td>
                         <td className="px-4 py-3 text-center text-gray-600">
                           {record.age || '-'}
                         </td>
                         <td className="px-4 py-3 text-gray-800 font-medium">
                           {record.scaleName}
                         </td>
                         <td className="px-4 py-3 text-center text-gray-700 font-medium">
                           {record.totalScore}
                         </td>
                         <td className="px-4 py-3 text-center font-medium" style={{ color: getLevelColor(record.resultLevel) }}>
                           {record.resultLevel}
                         </td>
                         <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                           {formatDateTime(record.createdAt)}
                         </td>
                         <td className="px-4 py-3">
                           <div className="flex items-center justify-center gap-3">
                             <button
                               onClick={() => navigate(`/admin/records/${record.id}`)}
                               className="text-[#2b6cb0] hover:text-[#1a4970] text-[14px] font-medium transition-colors"
                             >
                               查看详情
                             </button>
                             <button
                               onClick={() => setDeleteConfirm(record.id)}
                               className="text-[#c53030] hover:text-[#9b2c2c] text-[14px] font-medium transition-colors"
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
                className="flex items-center gap-2 px-4 py-2 text-[14px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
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
