import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { adminGetAssessment, adminDeleteAssessment } from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { scales } from '@client/src/data/scales';
import ReportContent from '@client/src/components/ReportContent';
import { printReport, exportImage } from '@client/src/utils/reportExport';
import type { GetAssessmentResponse } from '@shared/api.interface';
import { toast } from 'sonner';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { formatAge } from '@client/src/utils/format-age';
import {
  ArrowLeft,
  Printer,
  Image as ImageIcon,
  FileText,
  Trash2,
  Loader2,
  AlertTriangle,
} from 'lucide-react';

const AdminReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();
  const { profile } = useDoctorProfile();
  const [record, setRecord] = useState<GetAssessmentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState<'image' | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    if (!id) return;

    const fetchRecord = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await adminGetAssessment(id);
        setRecord(result);
      } catch (err: unknown) {
        logger.error('加载报告详情失败', err);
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
    };

    fetchRecord();
  }, [isAdmin, id, navigate, logout]);

  const handlePrint = () => {
    try {
      printReport();
    } catch (err) {
      logger.error('打印失败', err);
      toast.error('打印失败，请重试');
    }
  };

  const handleExportImage = async () => {
    if (!record || !scale) return;
    setExporting('image');
    try {
      await exportImage(scale, record, profile.name);
      toast.success('图片已导出');
    } catch (err: unknown) {
      logger.error('导出图片失败', err);
      const msg = err instanceof Error ? err.message : '导出图片失败，请稍后重试';
      toast.error(msg);
    } finally {
      setExporting(null);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await adminDeleteAssessment(id);
      navigate('/admin/records', { replace: true });
    } catch (err: unknown) {
      logger.error('删除记录失败', err);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      setError(axiosErr.response?.data?.error?.message || '删除失败，请稍后重试');
      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  // 基本字段校验：旧记录可能缺关键字段
  const isRecordIncomplete = record && (
    typeof record.totalScore !== 'number' ||
    !record.resultLevel ||
    !record.resultDiagnosis
  );

  const scale = record ? scales[record.scaleKey] : null;

  // 报告渲染错误的兜底 UI
  const reportErrorFallback = (params: { error: unknown }) => {
    const err = params.error as Error;
    return (
    <div className="bg-white rounded-lg p-8" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <div className="flex items-start gap-3 mb-4">
        <AlertTriangle className="w-6 h-6 flex-shrink-0" style={{ color: '#dd6b20' }} />
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-1">报告数据异常</h3>
          <p className="text-[14px] text-gray-600">
            该记录可能为历史数据，部分字段缺失，无法完整展示报告内容。
          </p>
        </div>
      </div>
      {record && (
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
          <div className="text-[14px] text-gray-700 space-y-1">
            <div><span className="font-medium">量表：</span>{scales[record.scaleKey]?.name || record.scaleKey || '-'}</div>
            <div><span className="font-medium">姓名：</span>{record.isAnonymous ? '匿名' : record.userName || '-'}</div>
            <div><span className="font-medium">编号：</span>{record.id || '-'}</div>
            <div><span className="font-medium">总分：</span>{typeof record.totalScore === 'number' ? record.totalScore : '-'}</div>
            <div><span className="font-medium">结果：</span>{record.resultLevel || '-'}</div>
          </div>
        </div>
      )}
      <p className="text-[12px] text-gray-400 mt-4">错误详情：{err?.message || '未知错误'}</p>
    </div>
    );
  };

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '960px' }}>
        {/* 顶部导航 */}
         <div className="flex items-center justify-between mb-6 print:hidden">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/records"
              className="flex items-center gap-2 text-gray-600 hover:text-[#3182ce] text-[14px] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              返回列表
            </Link>
            <span className="text-gray-300">|</span>
            <h1 className="text-xl font-bold text-gray-800">测评报告详情</h1>
          </div>

        </div>

        {/* 错误提示 */}
        {error && (
          <div
            className="flex items-start gap-2 p-4 rounded-lg mb-4"
            style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
          >
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span className="text-[14px]">{error}</span>
          </div>
        )}

        {/* 报告内容 */}
        {loading ? (
          <div
            className="bg-white rounded-lg flex items-center justify-center py-24"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
            <span className="ml-3 text-gray-500">加载中...</span>
          </div>
          ) : !record || !scale ? (
            <div
              className="bg-white rounded-lg flex flex-col items-center justify-center py-24 text-gray-400"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <FileText className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-[15px]">报告不存在或已被删除</p>
            </div>
           ) : isRecordIncomplete ? (
             <div
               className="bg-white rounded-lg p-6"
               style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
             >
               <div className="flex items-start gap-3 mb-4">
                 <AlertTriangle className="w-6 h-6 flex-shrink-0" style={{ color: '#dd6b20' }} />
                 <div>
                   <h3 className="text-lg font-bold text-gray-800 mb-1">该记录数据不完整</h3>
                   <p className="text-[14px] text-gray-600 mb-3">
                     这可能是一条历史记录，部分字段缺失。以下是可用的基本信息：
                   </p>
                 </div>
               </div>
               <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 mb-4">
                 <div className="text-[14px] text-gray-700 space-y-1">
                   <div><span className="font-medium">量表：</span>{scale.name || '-'}</div>
                   <div><span className="font-medium">姓名：</span>{record.isAnonymous ? '匿名' : record.userName || '-'}</div>
                   <div><span className="font-medium">性别：</span>{record.gender || '-'}</div>
                   <div><span className="font-medium">年龄：</span>{record.age ? formatAge(record.age, '-') : '-'}</div>
                   <div><span className="font-medium">总分：</span>{typeof record.totalScore === 'number' ? record.totalScore : '-'}</div>
                   <div><span className="font-medium">结果：</span>{record.resultLevel || '-'}</div>
                   <div><span className="font-medium">提交时间：</span>{record.createdAt || '-'}</div>
                 </div>
               </div>
             </div>
           ) : (
           <>
              <ErrorBoundary fallbackRender={reportErrorFallback}>
                <ReportContent
                  scaleKey={record.scaleKey}
                  scale={scale}
                  record={record}
                  showReliability={true}
                />
              </ErrorBoundary>
             {/* 底部操作栏 */}
             <div className="mt-6 flex flex-wrap items-center justify-center gap-3 print:hidden">
               <button
                 onClick={() => navigate('/admin/records')}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
               >
                 <ArrowLeft className="w-4 h-4" />
                 返回列表
               </button>
               <button
                 onClick={handlePrint}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
               >
                 <Printer className="w-4 h-4" />
                 打印
               </button>
               <button
                 onClick={handleExportImage}
                 disabled={exporting !== null}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
                 style={{ backgroundColor: '#3182ce' }}
               >
                 {exporting === 'image' ? (
                   <Loader2 className="w-4 h-4 animate-spin" />
                 ) : (
                   <ImageIcon className="w-4 h-4" />
                 )}
                 导出图片
               </button>
               <button
                 onClick={() => setShowDeleteConfirm(true)}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-white rounded-lg transition-all hover:opacity-90"
                 style={{ backgroundColor: '#c53030' }}
               >
                 <Trash2 className="w-4 h-4" />
                 删除记录
               </button>
             </div>
           </>
         )}
       </div>

      {/* 删除确认弹窗 */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => !deleting && setShowDeleteConfirm(false)}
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
                  确定要删除这条测评记录吗？删除后无法恢复。
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
              >
                取消
              </button>
              <button
                onClick={handleDelete}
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

export default AdminReportPage;
