import React, { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { adminGetAssessment, adminDeleteAssessment, saveAssessmentSignatures } from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { scales } from '@client/src/data/scales';
import { ensureScaleWithQuestions, legacyScaleFromRecord } from '@client/src/utils/scale-generic-template';
import ReportContent from '@client/src/components/ReportContent';
import type { GetAssessmentResponse } from '@shared/api.interface';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Printer,
  FileText,
  Trash2,
  AlertTriangle,
  Eye,
  X,
  Loader2,
} from 'lucide-react';

const AdminReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();
  const [record, setRecord] = useState<GetAssessmentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [viewMode, setViewMode] = useState(false);
  const [testerName, setTesterName] = useState<string | null>(null);
  const [reviewerName, setReviewerName] = useState<string | null>(null);
  const [signDate, setSignDate] = useState<string>('');

  /* 双签名回写测评记录（测试人/复核人独立保存）；失败仅记日志，不阻断预览 */
  const persistSignatures = (tester: string | null, reviewer: string | null) => {
    if (!id) return;
    void saveAssessmentSignatures(id, {
      testerName: tester ?? undefined,
      reviewerName: reviewer ?? undefined,
    }).catch((e) => logger.error('回写双签名失败', e));
  };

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
        setTesterName(result.testerName || null);
        setReviewerName(result.reviewerName || null);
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
    window.print();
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

  // 未完成历史答卷允许 totalScore/rawScore 为 null；
  // 仅在缺少等级结果时回退基础信息页，诊断/建议缺失由报告层兜底。
  const isRecordIncomplete = record && !record.resultLevel;

  const answersCount = Array.isArray(record?.answers) ? record.answers!.length : 0;
  const scale = record
    ? record.scaleKey === 'dast' && scales.dast_full && answersCount === scales.dast_full.total
      ? ensureScaleWithQuestions(scales.dast_full)
      : scales[record.scaleKey] ?? legacyScaleFromRecord(record)
    : null;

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
    <div className="min-h-screen py-6 px-4 md:px-6 bg-[#f7fafc] print:bg-white print:py-0 print:px-0">
      <div className="mx-auto max-w-[960px] print:max-w-none print:mx-0">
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
                   <div><span className="font-medium">年龄：</span>{record.age ? formatAge(record.age) : '-'}</div>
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
                  editable
                  testerName={testerName || undefined}
                  reviewerName={reviewerName || undefined}
                  signDate={signDate}
                  onTesterChange={(name) => {
                    setTesterName(name);
                    if (name) {
                      setSignDate(new Date().toISOString());
                    } else {
                      setSignDate('');
                    }
                    persistSignatures(name, reviewerName);
                  }}
                  onReviewerChange={(name) => {
                    setReviewerName(name);
                    persistSignatures(testerName, name);
                  }}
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
                 onClick={() => setViewMode(true)}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
               >
                 <Eye className="w-4 h-4" />
                 查看
               </button>
               <button
                 onClick={handlePrint}
                 className="flex items-center gap-2 px-5 py-2.5 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
               >
                 <Printer className="w-4 h-4" />
                 打印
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

      {/* 查看模式全屏 A4 文档 */}
      {viewMode && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center print:hidden"
          style={{ backgroundColor: 'rgba(26,32,44,0.85)' }}
        >
          <div className="w-full flex justify-between items-center px-4 py-3 bg-white/10 backdrop-blur-sm print:hidden">
            <span className="text-white text-sm">A4 文档版式预览</span>
            <button
              onClick={() => setViewMode(false)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-white border border-white/30 rounded hover:bg-white/10 transition-colors text-sm"
              aria-label="关闭查看"
            >
              <X className="w-4 h-4" />
              关闭
            </button>
          </div>
          <div
            className="flex-1 w-full overflow-auto flex justify-center py-6 print:py-0 print:overflow-visible"
            style={{ scrollBehavior: 'smooth' }}
          >
            <div
              style={{
                width: '794px',
                minHeight: '1123px',
                background: '#fff',
                boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
                borderRadius: '4px',
              }}
            >
              {!isRecordIncomplete && (
                <ErrorBoundary fallbackRender={reportErrorFallback}>
                  <ReportContent
                    scaleKey={record.scaleKey}
                    scale={scale}
                    record={record}
                    showReliability={true}
                    editable
                    testerName={testerName || undefined}
                    reviewerName={reviewerName || undefined}
                    signDate={signDate}
                    onTesterChange={(name) => {
                      setTesterName(name);
                      if (name) {
                        setSignDate(new Date().toISOString());
                      } else {
                        setSignDate('');
                      }
                      persistSignatures(name, reviewerName);
                    }}
                    onReviewerChange={(name) => {
                      setReviewerName(name);
                      persistSignatures(testerName, name);
                    }}
                  />
                </ErrorBoundary>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReportPage;
