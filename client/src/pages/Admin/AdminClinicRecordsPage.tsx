import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import {
  adminListClinicRecords,
  adminDeleteClinicRecord,
  adminBatchDeleteClinicRecords,
} from '@client/src/api/clinic';
import { listUnlinkedAssessments } from '@client/src/api';
import type { ClinicRecord } from '@shared/api.interface';
import { normalizeDiagnosisList } from '@client/src/utils/icd-diagnosis-map';
import { getDepartmentDisplayName } from '@client/src/utils/department-map';
import { formatAge } from '@client/src/utils/format-age';
import { printClinicRecord } from '@client/src/utils/clinic-print';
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
  Pencil,
  Megaphone,
  BarChart3,
  ListTodo,
  Search,
  Link2,
} from 'lucide-react';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';

const PAGE_SIZE = 50;

const DEPARTMENT_OPTIONS = [
  { value: '', label: '全部科室' },
  { value: 'psychiatry', label: '精神科' },
  { value: 'psychology', label: '心理科' },
  { value: '儿童精神科', label: '儿童精神科' },
  { value: 'internal-medicine', label: '内科' },
  { value: 'surgery', label: '外科' },
  { value: 'pediatrics', label: '儿科' },
  { value: 'gynecology', label: '妇科' },
  { value: 'dermatology', label: '皮肤科' },
  { value: 'urology', label: '泌尿外科' },
  { value: '男科', label: '男科' },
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

const getMainDiagnosis = (record: ClinicRecord): string => {
  if (!record.diagnoses || record.diagnoses.length === 0) return '未诊断';
  const first = record.diagnoses[0];
  return normalizeDiagnosisList([first])[0]?.name || '未诊断';
};

const AdminClinicRecordsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();

  const [records, setRecords] = useState<ClinicRecord[]>([]);
  const [unlinkedCounts, setUnlinkedCounts] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [patientName, setPatientName] = useState('');
  const [department, setDepartment] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  // 批量删除相关状态：选中的病历 ID 集合、确认弹窗开关、删除中 loading
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);
  const [batchDeleting, setBatchDeleting] = useState(false);

  // 按患者姓名统计待关联历史报告，供列表直接显示
  const loadUnlinkedCounts = useCallback(async (items: ClinicRecord[]) => {
    const names = Array.from(new Set(items.map((r) => r.patientName).filter(Boolean)));
    const counts: Record<string, number> = {};
    await Promise.all(names.map(async (name) => {
      try {
        const list = await listUnlinkedAssessments(name);
        counts[name] = list.length;
      } catch {
        counts[name] = 0;
      }
    }));
    setUnlinkedCounts(counts);
  }, []);

  // 加载病历列表：按患者姓名模糊匹配 + 科室精确筛选 + 分页
  const fetchRecords = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const result = await adminListClinicRecords({
        page,
        pageSize: PAGE_SIZE,
        patientName: patientName.trim() || undefined,
        department: department || undefined,
      });
      setRecords(result.items);
      setTotal(result.total);
      void loadUnlinkedCounts(result.items);
    } catch (err: unknown) {
      logger.error('加载病历列表失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(
        axiosErr.response?.data?.error?.message || '加载失败，请稍后重试',
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin, page, patientName, department, logout, navigate, loadUnlinkedCounts]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    fetchRecords();
  }, [isAdmin, page, fetchRecords, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  // 搜索筛选：重置到第一页再刷新列表
  const handleSearch = () => {
    setPage(1);
    fetchRecords();
  };

  const handlePrint = (record: ClinicRecord): void => {
    printClinicRecord(record);
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await adminDeleteClinicRecord(id);
      setDeleteConfirm(null);
      // 同步从批量选中集合中移除已删除项
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      // 单条删除后若本页为空则回退一页
      if (records.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        fetchRecords();
      }
    } catch (err: unknown) {
      logger.error('删除病历失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg = axiosErr.response?.data?.error?.message || '删除失败，请稍后重试';
      setError(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  // 单条勾选/取消：用 Set 管理选中 ID，保证去重
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // 全选/取消全选：切换当前页所有记录的选中状态
  const toggleSelectAll = () => {
    if (selectedIds.size === records.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(records.map((r: ClinicRecord) => r.id)));
    }
  };

  // 批量删除：将选中的 ID 列表提交后端；删除后若当前页无数据则回退一页
  const handleBatchDelete = async () => {
    if (selectedIds.size === 0) return;
    setBatchDeleting(true);
    try {
      await adminBatchDeleteClinicRecords(Array.from(selectedIds));
      setBatchDeleteOpen(false);
      setSelectedIds(new Set());
      // 边界处理：本页删完后自动跳到上一页，避免空页
      const remaining = records.length - selectedIds.size;
      if (remaining <= 0 && page > 1) {
        setPage(page - 1);
      } else {
        fetchRecords();
      }
    } catch (err: unknown) {
      logger.error('批量删除病历失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg = axiosErr.response?.data?.error?.message || '批量删除失败，请稍后重试';
      setError(msg);
      toast.error(msg);
    } finally {
      setBatchDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const allSelected = records.length > 0 && selectedIds.size === records.length;

  if (!isAdmin) return null;

  return (
    <div
      className="min-h-screen py-6 px-4 md:px-6"
      style={{ backgroundColor: '#f7fafc' }}
    >
      <div className="mx-auto" style={{ maxWidth: '1100px' }}>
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
                病历管理
              </h1>
              <p className="text-[13px] text-gray-500">共 {total} 条门诊病历</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 flex-1 min-w-0">
            <button
              onClick={() => navigate('/admin/clinic/pending-assessments')}
              className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-[#2b6cb0] bg-[#ebf8ff] border border-[#90cdf4] rounded-lg hover:border-[#3182ce] hover:bg-[#e6f6ff] transition-all"
            >
              <Link2 className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">待关联报告</span>
            </button>
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">数据看板</span>
            </button>
            <button
              onClick={() => navigate('/admin/records')}
              className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">测评记录</span>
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

        {/* 错误提示 */}
        {error && (
          <div
            className="flex items-center justify-between p-4 rounded-lg mb-4"
            style={{ backgroundColor: '#fef2f2' }}
          >
            <div
              className="flex items-center gap-2"
              style={{ color: '#c53030' }}
            >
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

        {/* 主内容区 */}
        <div
          className="bg-white rounded-lg overflow-hidden"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
          {/* 筛选栏 */}
          <div className="p-4 border-b border-gray-100 flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-[14px] text-gray-600">患者姓名：</span>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="请输入姓名搜索"
                className="w-44 px-3 py-1.5 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[14px] text-gray-600">科室：</span>
              <ComboboxSelect
                value={department}
                onChange={setDepartment}
                options={DEPARTMENT_OPTIONS}
                placeholder="全部科室"
                searchPlaceholder="搜索科室..."
                allowCustom={false}
                className="w-36"
                size="sm"
              />
            </div>
            <button
              onClick={handleSearch}
              className="flex items-center gap-1.5 px-4 py-1.5 text-[14px] text-white rounded-md hover:opacity-90 transition-all"
              style={{ backgroundColor: '#3182ce' }}
            >
              <Search className="w-4 h-4" />
              搜索
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2
                className="w-8 h-8 animate-spin"
                style={{ color: '#3182ce' }}
              />
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : records.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <FileText className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-[15px]">暂无病历记录</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-[14px]">
                  <thead>
                      <tr
                        style={{
                          backgroundColor: '#f7fafc',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        <th className="px-3 py-3 text-center font-medium text-gray-600 whitespace-nowrap w-10">
                          <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={toggleSelectAll}
                            className="w-4 h-4 accent-[#3182ce] rounded cursor-pointer"
                            aria-label="全选"
                          />
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                          登记号
                        </th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                        患者姓名
                      </th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">
                        性别
                      </th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">
                        年龄
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                        科室
                      </th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">
                        就诊日期
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                        诊断
                      </th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap w-[110px]">
                        历史报告
                      </th>
                      <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap w-[230px]">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((record: ClinicRecord) => (
                       <tr
                         key={record.id}
                         className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                       >
                         <td className="px-3 py-3 text-center">
                           <input
                             type="checkbox"
                             checked={selectedIds.has(record.id)}
                             onChange={() => toggleSelect(record.id)}
                             className="w-4 h-4 accent-[#3182ce] rounded cursor-pointer"
                             aria-label={`选择病历 ${record.recordNo}`}
                           />
                         </td>
                         <td className="px-4 py-3 text-gray-800 font-medium">
                           {record.recordNo}
                         </td>
                        <td className="px-4 py-3 text-gray-700">
                          {record.patientName}
                        </td>
                        <td className="px-4 py-3 text-center text-gray-600">
                          {record.gender || '-'}
                        </td>
                        <td className="px-4 py-3 text-center text-gray-600 whitespace-nowrap">
                           {record.age ? formatAge(record.age, '-') : '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-700 min-w-[100px] max-w-[160px] break-words leading-snug">
                           {getDepartmentDisplayName(record.department)}
                         </td>
                        <td className="px-4 py-3 text-center text-gray-600 whitespace-nowrap">
                          {record.visitDate}
                        </td>
                        <td className="px-4 py-3 text-gray-700 max-w-[200px]">
                          <div className="line-clamp-2 leading-snug" title={getMainDiagnosis(record)}>
                            {getMainDiagnosis(record)}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          {(unlinkedCounts[record.patientName] || 0) > 0 ? (
                            <button
                              onClick={() => navigate(`/admin/clinic/records/${record.id}`)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#ebf8ff] text-[#2b6cb0] text-[12px] font-medium hover:bg-[#bee3f8] transition-colors"
                              title="打开病历后可关联同名历史报告"
                            >
                              <Link2 className="w-3.5 h-3.5" />
                              {unlinkedCounts[record.patientName]} 份待关联
                            </button>
                          ) : (
                            <span className="text-gray-300">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-2 whitespace-nowrap">
                            <button
                              onClick={() =>
                                navigate(`/admin/clinic/records/${record.id}`)
                              }
                              className="flex items-center gap-1 text-[#3182ce] hover:text-[#2c5282] text-[14px] font-medium transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                              查看
                            </button>
                            <button
                              onClick={() => handlePrint(record)}
                              className="flex items-center gap-1 text-[#3182ce] hover:text-[#2c5282] text-[14px] font-medium transition-colors"
                            >
                              打印
                            </button>
                            <button
                              onClick={() =>
                                navigate(
                                  `/admin/clinic/records/${record.id}?mode=edit`,
                                )
                              }
                              className="flex items-center gap-1 text-[#38a169] hover:text-[#2f855a] text-[14px] font-medium transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                              编辑
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(record.id)}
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

               {/* 底部操作栏：左侧批量删除 / 全选，右侧分页 */}
               <div className="flex items-center justify-between px-4 py-4 border-t border-gray-100">
                 <div className="flex items-center gap-4">
                   <label className="flex items-center gap-2 cursor-pointer text-[13px] text-gray-600">
                     <input
                       type="checkbox"
                       checked={allSelected}
                       onChange={toggleSelectAll}
                       className="w-4 h-4 accent-[#3182ce] rounded"
                     />
                     <span>
                       全选
                       {selectedIds.size > 0 && (
                         <span className="text-[#3182ce] ml-1">
                           （已选 {selectedIds.size} 条）
                         </span>
                       )}
                     </span>
                   </label>
                   <button
                     onClick={() => selectedIds.size > 0 && setBatchDeleteOpen(true)}
                     disabled={selectedIds.size === 0}
                     className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] text-white rounded-md transition-all disabled:bg-gray-300 disabled:cursor-not-allowed"
                     style={{
                       backgroundColor: selectedIds.size > 0 ? '#c53030' : '#cbd5e0',
                     }}
                   >
                     <Trash2 className="w-3.5 h-3.5" />
                     批量删除
                   </button>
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
                    onClick={() =>
                      setPage(Math.min(totalPages, page + 1))
                    }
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
            style={{
              maxWidth: '400px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-5">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: '#fef2f2' }}
              >
                <AlertTriangle
                  className="w-5 h-5"
                  style={{ color: '#c53030' }}
                />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">
                  确认删除
                </h3>
                <p className="text-[14px] text-gray-600">
                  确定要删除这条病历记录吗？删除后无法恢复。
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
       {batchDeleteOpen && (
         <div
           className="fixed inset-0 flex items-center justify-center z-50"
           style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
           onClick={() => !batchDeleting && setBatchDeleteOpen(false)}
         >
           <div
             className="bg-white rounded-lg p-6 mx-4 w-full"
             style={{
               maxWidth: '420px',
               boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
             }}
             onClick={(e) => e.stopPropagation()}
           >
             <div className="flex items-start gap-3 mb-5">
               <div
                 className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                 style={{ backgroundColor: '#fef2f2' }}
               >
                 <AlertTriangle
                   className="w-5 h-5"
                   style={{ color: '#c53030' }}
                 />
               </div>
               <div>
                 <h3 className="text-lg font-bold text-gray-800 mb-1">
                   确认批量删除
                 </h3>
                 <p className="text-[14px] text-gray-600">
                   您将删除选中的 {selectedIds.size} 条病历记录，此操作不可撤销，确定继续吗？
                 </p>
               </div>
             </div>
             <div className="flex items-center justify-end gap-3">
               <button
                 onClick={() => setBatchDeleteOpen(false)}
                 disabled={batchDeleting}
                 className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
               >
                 取消
               </button>
               <button
                 onClick={handleBatchDelete}
                 disabled={batchDeleting}
                 className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
                 style={{ backgroundColor: '#c53030' }}
               >
                 {batchDeleting ? (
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

export default AdminClinicRecordsPage;
