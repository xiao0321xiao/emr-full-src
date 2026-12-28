import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { admin } from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { usePageLoadTimer } from '@client/src/hooks/usePageLoadTimer';
import { resolveShareUrl } from '@client/src/utils/share-url';
import type {
  AdminAssessmentCodeItem,
  AdminAssessmentCodeCreatedItem,
} from '@shared/api.interface';
import { scales, isPlaceholderScale } from '@client/src/data/scales';
import {
  Shield,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Plus,
  QrCode,
  Loader2,
  AlertTriangle,
  X,
  Copy,
  Check,
  BarChart3,
  Megaphone,
  ListTodo,
  Users,
  Settings,
  Ticket,
  Search,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { PatientSelect } from '@client/src/components/selectors';
import type { Patient } from '@client/src/data/patients';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Badge } from '@client/src/components/ui/badge';
import { Image } from '@client/src/components/ui/image';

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

const formatDate = (dateStr: string): string => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getCodeStatusInfo = (
  code: AdminAssessmentCodeItem,
): { label: string; color: string; bgColor: string } => {
  const isExpired = code.expiresAt && new Date(code.expiresAt).getTime() < Date.now();
  if (isExpired && code.status === 'active') {
    return { label: '已过期', color: '#dd6b20', bgColor: '#fff5eb' };
  }
  if (code.status === 'active') {
    return { label: '未使用', color: '#38a169', bgColor: '#f0fff4' };
  }
  return { label: '已使用', color: '#718096', bgColor: '#f7fafc' };
};

interface QrCodeBatchData {
  batchId: string;
  codes: AdminAssessmentCodeCreatedItem[];
  patientName?: string;
  syncWarning?: string;
}

const AdminAssessmentCodesPage: React.FC = () => {
  usePageLoadTimer('admin/assessment-codes');
  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();

  const [codes, setCodes] = useState<AdminAssessmentCodeItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 筛选
  const [filterScaleKey, setFilterScaleKey] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');

  // 生成弹窗
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [selectedScaleKeys, setSelectedScaleKeys] = useState<string[]>([]);
  const [assessedScaleKeys, setAssessedScaleKeys] = useState<string[]>([]);
  const [scaleSearch, setScaleSearch] = useState('');
  const [createForm, setCreateForm] = useState({
    patientId: '',
    patientKey: '',
    patientName: '',
    expiresAt: '',
    remark: '',
  });
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // 二维码弹窗（支持批量）
  const [qrDialogData, setQrDialogData] = useState<QrCodeBatchData | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState('');

  /* 专属码是发给患者在手机上扫码作答的，本地回环/局域网地址手机打不开，
     一律指向线上网页版基线（resolveShareUrl 本地部署时拼线上域名）。 */
  const resolveScanUrl = useCallback((path: string) => {
    return resolveShareUrl(path);
  }, []);

  // 删除确认
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const scaleOptions = useMemo(() => {
    return Object.values(scales)
      .filter((s) => !isPlaceholderScale(s.key))
      .map((s) => ({ key: s.key, name: s.name }));
  }, []);

  const filteredScales = useMemo(() => {
    if (!scaleSearch.trim()) return scaleOptions;
    const q = scaleSearch.trim().toLowerCase();
    return scaleOptions.filter(
      (s) => s.name.toLowerCase().includes(q) || s.key.toLowerCase().includes(q),
    );
  }, [scaleOptions, scaleSearch]);

  const selectedScales = useMemo(() => {
    return scaleOptions.filter((s) => selectedScaleKeys.includes(s.key));
  }, [scaleOptions, selectedScaleKeys]);

  const fetchCodes = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const result = await admin.listAssessmentCodes(
        page,
        PAGE_SIZE,
        filterScaleKey || undefined,
        filterStatus || undefined,
      );
      setCodes(result.items);
      setTotal(result.total);
    } catch (err: unknown) {
      logger.error('加载测评码列表失败', err);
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
  }, [isAdmin, page, filterScaleKey, filterStatus, logout, navigate]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    fetchCodes();
  }, [isAdmin, navigate, fetchCodes]);

  const fetchAssessedScales = useCallback(async (patientKey: string) => {
    if (!patientKey || !isAdmin) return;
    try {
      const result = await admin.getPatientAssessedScales(patientKey);
      setAssessedScaleKeys(result.assessedScales || []);
      // 清除已测量表的选中状态
      setSelectedScaleKeys((prev) =>
        prev.filter((k) => !(result.assessedScales || []).includes(k)),
      );
    } catch (err: unknown) {
      logger.error('获取患者已测量表失败', err);
      setAssessedScaleKeys([]);
    }
  }, [isAdmin]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const toggleScale = (key: string) => {
    setSelectedScaleKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const removeScale = (key: string) => {
    setSelectedScaleKeys((prev) => prev.filter((k) => k !== key));
  };

  const selectAllVisible = () => {
    const visibleKeys = filteredScales
      .filter((s) => !assessedScaleKeys.includes(s.key))
      .map((s) => s.key);
    setSelectedScaleKeys((prev) => {
      const set = new Set(prev);
      visibleKeys.forEach((k) => set.add(k));
      return Array.from(set);
    });
  };

  const invertVisible = () => {
    const visibleKeys = filteredScales
      .filter((s) => !assessedScaleKeys.includes(s.key))
      .map((s) => s.key);
    setSelectedScaleKeys((prev) => {
      const set = new Set(prev);
      const result = new Set(prev);
      visibleKeys.forEach((k) => {
        if (set.has(k)) result.delete(k);
        else result.add(k);
      });
      return Array.from(result);
    });
  };

  const clearAllScales = () => {
    setSelectedScaleKeys([]);
  };

  const handleCreate = async () => {
    const selectableKeys = selectedScaleKeys.filter(
      (k) => !assessedScaleKeys.includes(k),
    );
    if (selectableKeys.length === 0) {
      setError('请至少选择一个未测量表');
      return;
    }
    setCreating(true);
    try {
      const selectedNames = selectedScales
        .filter((s) => !assessedScaleKeys.includes(s.key))
        .map((s) => s.name);
      const result = await admin.createAssessmentCode({
        scaleKeys: selectableKeys,
        scaleNames: selectedNames,
        patientKey: createForm.patientKey || undefined,
        patientName: createForm.patientName || undefined,
        patientId: createForm.patientId || undefined,
        gender: selectedPatient?.gender || undefined,
        age: selectedPatient ? String(selectedPatient.age) : undefined,
        department: selectedPatient?.department || selectedPatient?.ward || undefined,
        bedNo: selectedPatient?.bedNo || undefined,
        inpatientNo:
          selectedPatient?.patientType === '住院' || selectedPatient?.patientType === 'inpatient'
            ? selectedPatient?.inpatientNo || selectedPatient?.patientNo || undefined
            : undefined,
        expiresAt: createForm.expiresAt || undefined,
        remark: createForm.remark || undefined,
      });
      setShowCreateDialog(false);
      // 重置表单
      setSelectedScaleKeys([]);
      setAssessedScaleKeys([]);
      setScaleSearch('');
      setCreateForm({
        patientId: '',
        patientKey: '',
        patientName: '',
        expiresAt: '',
        remark: '',
      });
      setSelectedPatient(null);
      // 显示二维码弹窗（批量）
      setQrDialogData({
        batchId: result.batchId,
        codes: result.codes,
        patientName: createForm.patientName || undefined,
        syncWarning: result.syncWarning,
      });
      // 刷新列表
      if (page === 1) {
        fetchCodes();
      } else {
        setPage(1);
      }
    } catch (err: unknown) {
      logger.error('创建测评码失败', err);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      setError(axiosErr.response?.data?.error?.message || '创建失败，请稍后重试');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await admin.deleteAssessmentCode(id);
      setDeleteConfirm(null);
      if (codes.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        fetchCodes();
      }
    } catch (err: unknown) {
      logger.error('删除测评码失败', err);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      setError(axiosErr.response?.data?.error?.message || '删除失败，请稍后重试');
    } finally {
      setDeleting(false);
    }
  };

  const handleShowQrForCode = (code: string) => {
    const item = codes.find((c) => c.code === code);
    if (!item) return;
    setQrDialogData({
      batchId: item.batchId || '',
      codes: [
        {
          id: item.id,
          code: item.code,
          scaleKey: item.scaleKey,
          scaleName: item.scaleName,
        },
      ],
      patientName: item.patientName,
    });
  };

  const handleCopyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setCopiedLink(url);
      setTimeout(() => {
        setCopied(false);
        setCopiedLink('');
      }, 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setCopiedLink(url);
      setTimeout(() => {
        setCopied(false);
        setCopiedLink('');
      }, 2000);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const getQrUrl = (item: AdminAssessmentCodeCreatedItem): string => {
    const url = resolveScanUrl(`/assessment/${item.scaleKey}?code=${item.code}`);
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=10&data=${encodeURIComponent(url)}`;
  };

  const getAssessmentUrl = (item: AdminAssessmentCodeCreatedItem): string => {
    return resolveScanUrl(`/assessment/${item.scaleKey}?code=${item.code}`);
  };

  const batchEntryUrl = useMemo(() => {
    if (!qrDialogData?.batchId) return '';
    return resolveScanUrl(`/assessment-batch/${qrDialogData.batchId}`);
  }, [qrDialogData, resolveScanUrl]);

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '1280px' }}>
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
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 whitespace-nowrap">测评码管理</h1>
              <p className="text-[13px] text-gray-500">
                共 {total} 个测评码
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <button
              onClick={() => navigate('/admin/records')}
              className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">测评记录</span>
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
              onClick={() => navigate('/admin/patients')}
              className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-gray-600 hover:text-[#3182ce] border border-gray-300 rounded-lg hover:border-[#3182ce] transition-all"
            >
              <Users className="w-4 h-4" />
              <span className="hidden md:inline whitespace-nowrap">患者管理</span>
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

        {/* 操作栏 */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={filterScaleKey} onValueChange={setFilterScaleKey}>
              <SelectTrigger className="w-[180px]" size="sm">
                <SelectValue placeholder="全部量表" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部量表</SelectItem>
                {scaleOptions.map((s) => (
                  <SelectItem key={s.key} value={s.key}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px]" size="sm">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="active">未使用</SelectItem>
                <SelectItem value="completed">已使用</SelectItem>
                <SelectItem value="used">已使用</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <button
            onClick={() => setShowCreateDialog(true)}
            className="flex items-center gap-2 px-3 py-2 whitespace-nowrap flex-shrink-0 text-[13px] text-white rounded-lg transition-all"
            style={{ backgroundColor: '#2b6cb0' }}
          >
            <Plus className="w-4 h-4" />
            <span>生成测评码</span>
          </button>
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
          ) : codes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <Ticket className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-[15px]">暂无测评码</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-[14px]">
                  <thead>
                    <tr
                      className="text-left text-gray-500 border-b"
                      style={{ backgroundColor: '#f7fafc' }}
                    >
                      <th className="px-4 py-3 font-medium">测评码</th>
                      <th className="px-4 py-3 font-medium">量表</th>
                      <th className="px-4 py-3 font-medium">批次</th>
                      <th className="px-4 py-3 font-medium">患者</th>
                      <th className="px-4 py-3 font-medium">状态</th>
                      <th className="px-4 py-3 font-medium">有效期</th>
                      <th className="px-4 py-3 font-medium">创建时间</th>
                      <th className="px-4 py-3 font-medium text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {codes.map((code) => {
                      const statusInfo = getCodeStatusInfo(code);
                      return (
                        <tr
                          key={code.id}
                          className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <span
                              className="font-mono tracking-wider font-medium"
                              style={{ color: '#2b6cb0' }}
                            >
                              {code.code}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-700">{code.scaleName}</td>
                          <td className="px-4 py-3">
                            {code.batchId ? (
                              <span
                                className="font-mono text-[12px] text-gray-500"
                                title={code.batchId}
                              >
                                {code.batchId.slice(0, 8)}...
                              </span>
                            ) : (
                              <span className="text-gray-400 text-[12px]">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {code.patientName || code.patientKey || '-'}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className="inline-flex items-center px-2 py-1 rounded-full text-[12px] font-medium"
                              style={{
                                color: statusInfo.color,
                                backgroundColor: statusInfo.bgColor,
                              }}
                            >
                              {statusInfo.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {formatDate(code.expiresAt)}
                          </td>
                          <td className="px-4 py-3 text-gray-500 text-[13px]">
                            {formatDateTime(code.createdAt)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleShowQrForCode(code.code)}
                                className="p-2 text-gray-500 hover:text-[#3182ce] hover:bg-blue-50 rounded-md transition-colors"
                                title="查看二维码"
                                aria-label={`查看${code.code}二维码`}
                              >
                                <QrCode className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(code.id)}
                                className="p-2 text-gray-500 hover:text-[#c53030] hover:bg-red-50 rounded-md transition-colors"
                                title="删除"
                                aria-label={`删除${code.code}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* 分页 */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t">
                  <span className="text-[13px] text-gray-500">
                    共 {total} 条，第 {page}/{totalPages} 页
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setPage(page - 1)}
                      disabled={page <= 1}
                      className="p-2 text-gray-500 hover:text-[#3182ce] hover:bg-blue-50 rounded-md disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      aria-label="上一页"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setPage(page + 1)}
                      disabled={page >= totalPages}
                      className="p-2 text-gray-500 hover:text-[#3182ce] hover:bg-blue-50 rounded-md disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      aria-label="下一页"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* 生成测评码弹窗 */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>生成测评码</DialogTitle>
            <DialogDescription>
              选择量表并填写信息，可多选批量生成
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 overflow-y-auto">
            {/* 量表多选 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>量表 <span className="text-red-500">*</span></Label>
                <span className="text-[12px] text-gray-500">
                  已选 {selectedScaleKeys.length} 个
                </span>
              </div>

              {/* 已选量表标签 */}
              {selectedScales.length > 0 && (
                <div className="flex flex-wrap gap-1.5 p-2 border rounded-lg bg-gray-50 min-h-[40px]">
                  {selectedScales.map((s) => (
                    <Badge
                      key={s.key}
                      variant="secondary"
                      className="cursor-pointer hover:bg-gray-200"
                      onClick={() => removeScale(s.key)}
                    >
                      {s.name}
                      <X className="w-3 h-3 ml-1" />
                    </Badge>
                  ))}
                </div>
              )}

              {/* 已测量表提示 */}
              {createForm.patientKey && assessedScaleKeys.length > 0 && (
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-[13px]"
                  style={{ backgroundColor: '#ebf8ff', color: '#2b6cb0' }}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    已选择患者：{createForm.patientName}，已自动剔除 {assessedScaleKeys.length} 个已测量表
                  </span>
                </div>
              )}

              {/* 搜索框 + 全选/反选 */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="搜索量表名称"
                    value={scaleSearch}
                    onChange={(e) => setScaleSearch(e.target.value)}
                    className="pl-8"
                  />
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={selectAllVisible}
                  type="button"
                >
                  全选
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={invertVisible}
                  type="button"
                >
                  反选
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={clearAllScales}
                  type="button"
                >
                  清空
                </Button>
              </div>

              {/* 量表列表 */}
              <div
                className="border rounded-lg p-2 max-h-[240px] overflow-y-auto"
                style={{ backgroundColor: '#fafbfc' }}
              >
                {filteredScales.length === 0 ? (
                  <div className="py-8 text-center text-gray-400 text-[13px]">
                    未找到匹配的量表
                  </div>
                ) : createForm.patientKey &&
                  assessedScaleKeys.length > 0 &&
                  scaleOptions.every((s) => assessedScaleKeys.includes(s.key)) ? (
                  <div
                    className="py-6 px-3 text-center text-[13px] rounded-lg"
                    style={{ backgroundColor: '#fffbeb', color: '#b7791f' }}
                  >
                    该患者已完成全部可测量表
                  </div>
                ) : (
                  <div className="space-y-1">
                    {filteredScales.map((s) => {
                      const isAssessed = assessedScaleKeys.includes(s.key);
                      return (
                        <label
                          key={s.key}
                          className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md transition-colors ${
                            isAssessed
                              ? 'opacity-60 cursor-not-allowed'
                              : 'hover:bg-white cursor-pointer'
                          }`}
                        >
                          <Checkbox
                            checked={selectedScaleKeys.includes(s.key)}
                            disabled={isAssessed}
                            onCheckedChange={() => !isAssessed && toggleScale(s.key)}
                          />
                          <span className="text-[14px] text-gray-700">
                            {s.name}
                            {isAssessed && (
                              <span
                                className="ml-1.5 text-[12px]"
                                style={{ color: '#a0aec0' }}
                              >
                                （已测）
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* 患者选择 */}
            <div className="space-y-2">
              <Label>患者</Label>
              <PatientSelect
                patientType="all"
                value={createForm.patientId}
                onChange={(patient: Patient) => {
                  const key = patient.patientNo || patient.id;
                  setCreateForm((prev) => ({
                    ...prev,
                    patientId: patient.id,
                    patientName: patient.name,
                    patientKey: key,
                  }));
                  setSelectedPatient(patient);
                  void fetchAssessedScales(key);
                }}
                allowDelete
                onDeleted={() => {
                  setCreateForm((prev) => ({
                    ...prev,
                    patientId: '',
                    patientName: '',
                    patientKey: '',
                  }));
                  setAssessedScaleKeys([]);
                }}
                placeholder="搜索患者姓名或就诊号"
              />
              <p className="text-[12px] text-gray-500">选填，搜索后选中患者自动回填姓名和就诊号</p>
            </div>

            {/* 有效期 */}
            <div className="space-y-2">
              <Label>有效期至</Label>
              <Input
                type="date"
                value={createForm.expiresAt}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, expiresAt: e.target.value }))
                }
              />
              <p className="text-[12px] text-gray-500">不填则默认 30 天后过期</p>
            </div>

            {/* 备注 */}
            <div className="space-y-2">
              <Label>备注</Label>
              <Input
                placeholder="选填"
                value={createForm.remark}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, remark: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              取消
            </Button>
            <Button
              onClick={handleCreate}
              disabled={creating || selectedScaleKeys.length === 0}
              style={{ backgroundColor: '#2b6cb0' }}
            >
              {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              生成测评码
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 二维码弹窗（支持批量） */}
      <Dialog open={!!qrDialogData} onOpenChange={(open) => !open && setQrDialogData(null)}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>
              测评码二维码
              {qrDialogData && qrDialogData.codes.length > 1 && (
                <span className="ml-2 text-[13px] font-normal text-gray-500">
                  （共 {qrDialogData.codes.length} 个量表）
                </span>
              )}
            </DialogTitle>
            <DialogDescription>
              扫描二维码即可进入测评页面
            </DialogDescription>
          </DialogHeader>

          {qrDialogData?.syncWarning && (
            <div
              className="mx-6 mb-3 p-3 rounded-lg border flex items-start gap-2"
              style={{ backgroundColor: '#fffaf0', borderColor: '#fbd38d', color: '#9c4221' }}
            >
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span className="text-[12px] leading-5">{qrDialogData.syncWarning}</span>
            </div>
          )}

          <div className="flex-1 overflow-y-auto py-4">
            {/* 批量入口链接 */}
            {qrDialogData && qrDialogData.batchId && qrDialogData.codes.length > 1 && (
              <div
                className="mb-4 p-3 rounded-lg border"
                style={{ backgroundColor: '#f0f9ff', borderColor: '#bee3f8' }}
              >
                <Label className="text-[13px]" style={{ color: '#2b6cb0' }}>
                  📋 批量测评入口（扫码完成全部测评）
                </Label>
                <div className="flex items-center gap-2 mt-2">
                  <Input
                    readOnly
                    value={batchEntryUrl}
                    className="text-[12px] font-mono"
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => handleCopyLink(batchEntryUrl)}
                    aria-label="复制批量链接"
                  >
                    {copied && copiedLink === batchEntryUrl ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* 二维码网格 */}
            {qrDialogData && (
              <div
                className={
                  qrDialogData.codes.length === 1
                    ? 'flex flex-col items-center'
                    : 'grid grid-cols-2 gap-4'
                }
              >
                {qrDialogData.codes.map((item) => {
                  const url = getAssessmentUrl(item);
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col items-center p-3 border rounded-lg bg-white"
                    >
                      <div className="text-[14px] font-medium text-gray-700 mb-2 text-center">
                        {item.scaleName}
                      </div>
                      <div className="p-2 bg-white border rounded-lg">
                        <Image
                          src={getQrUrl(item)}
                          alt={`${item.scaleName}二维码`}
                          width={140}
                          height={140}
                          className="w-[140px] h-[140px]"
                        />
                      </div>
                      <div className="mt-2 text-center">
                        <span
                          className="font-mono text-sm font-semibold tracking-wider"
                          style={{ color: '#2b6cb0' }}
                        >
                          {item.code}
                        </span>
                      </div>
                      <div className="mt-2 w-full">
                        <div className="flex items-center gap-1">
                          <Input
                            readOnly
                            value={url}
                            className="text-[10px] font-mono flex-1 min-w-0"
                          />
                          <Button
                            size="icon"
                            variant="outline"
                            className="shrink-0"
                            onClick={() => handleCopyLink(url)}
                            aria-label={`复制${item.scaleName}链接`}
                          >
                            {copied && copiedLink === url ? (
                              <Check className="w-3.5 h-3.5 text-green-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              onClick={() => setQrDialogData(null)}
              style={{ backgroundColor: '#2b6cb0' }}
            >
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认弹窗 */}
      <Dialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              删除后该测评码将无法使用，确定要删除吗？
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              取消
            </Button>
            <Button
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              disabled={deleting}
              style={{ backgroundColor: '#c53030' }}
            >
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAssessmentCodesPage;
