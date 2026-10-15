import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { adminGetAssessment, adminDeleteAssessment } from '@client/src/api';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { scales } from '@client/src/data/scales';
import ReportContent from '@client/src/components/ReportContent';
import type { GetAssessmentResponse } from '@shared/api.interface';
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
  const [record, setRecord] = useState<GetAssessmentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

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
    window.print();
  };

  const handleExportImage = async () => {
    try {
      const html2canvas = (await import('html2canvas')).default;
      if (!reportRef.current) return;
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `${record?.scaleName || '测评报告'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err: unknown) {
      logger.error('导出图片失败', err);
      setError('导出图片失败，请稍后重试');
    }
  };

  const handleExportWord = async () => {
    try {
      const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } = await import('docx');
      if (!record) return;

      const children: Paragraph[] = [];

      // 标题
      children.push(
        new Paragraph({
          text: record.scaleName,
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { after: 100 },
        })
      );
      children.push(
        new Paragraph({
          text: '测 评 报 告',
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
          border: {
            bottom: { style: BorderStyle.SINGLE, size: 6, color: '2B6CB0' },
          },
        })
      );

      // 基本信息
      children.push(
        new Paragraph({ text: '基本信息', heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 200 } })
      );
      children.push(new Paragraph({ text: `姓名：${record.isAnonymous ? '匿名' : record.userName}` }));
      children.push(new Paragraph({ text: `性别：${record.gender || '-'}` }));
      children.push(new Paragraph({ text: `年龄：${record.age || '-'}` }));
      children.push(new Paragraph({ text: `测评日期：${new Date(record.createdAt).toLocaleDateString('zh-CN')}` }));

      // 诊断
      children.push(
        new Paragraph({ text: '诊断提示', heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 200 } })
      );
      children.push(new Paragraph({ text: `总分：${record.totalScore}` }));
      children.push(new Paragraph({ text: `结果等级：${record.resultLevel}` }));
      children.push(new Paragraph({ text: record.resultDiagnosis, spacing: { after: 200 } }));

      // 维度分析
      if (record.factorScores && Object.keys(record.factorScores).length > 0) {
        children.push(
          new Paragraph({ text: '维度分析', heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 200 } })
        );
        for (const [name, score] of Object.entries(record.factorScores)) {
          children.push(new Paragraph({ text: `${name}：${score} 分` }));
        }
      }

      // 建议
      children.push(
        new Paragraph({ text: '专业建议', heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 200 } })
      );
      children.push(new Paragraph({ text: record.resultSuggestion, spacing: { after: 200 } }));

      // 签名
      children.push(
        new Paragraph({ text: '心理咨询师：乐可', spacing: { before: 400 } })
      );
      children.push(new Paragraph({ text: '评定者：乐可' }));
      children.push(new Paragraph({ text: `报告日期：${new Date(record.createdAt).toLocaleDateString('zh-CN')}` }));

      const doc = new Document({
        sections: [{ properties: {}, children }],
      });

      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${record.scaleName || '测评报告'}.docx`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      logger.error('导出Word失败', err);
      setError('导出Word失败，请稍后重试');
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

  if (!isAdmin) return null;

  const scale = record ? scales[record.scaleKey] : null;

  return (
    <div className="min-h-screen py-6 px-4 md:px-6" style={{ backgroundColor: '#f7fafc' }}>
      <div className="mx-auto" style={{ maxWidth: '960px' }}>
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/records"
              className="flex items-center gap-2 text-gray-600 hover:text-[#2b6cb0] text-[14px] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              返回列表
            </Link>
            <span className="text-gray-300">|</span>
            <h1 className="text-xl font-bold text-gray-800">报告详情</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              disabled={!record}
              className="flex items-center gap-1.5 px-3 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all print:hidden"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">打印</span>
            </button>
            <button
              onClick={handleExportImage}
              disabled={!record}
              className="flex items-center gap-1.5 px-3 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all print:hidden"
            >
              <ImageIcon className="w-4 h-4" />
              <span className="hidden sm:inline">导出图片</span>
            </button>
            <button
              onClick={handleExportWord}
              disabled={!record}
              className="flex items-center gap-1.5 px-3 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all print:hidden"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">导出Word</span>
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              disabled={!record}
              className="flex items-center gap-1.5 px-3 py-2 text-[14px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90 print:hidden"
              style={{ backgroundColor: '#c53030' }}
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">删除</span>
            </button>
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
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#2b6cb0' }} />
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
        ) : (
          <div ref={reportRef}>
            <ReportContent scaleKey={record.scaleKey} scale={scale} record={record} />
          </div>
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
