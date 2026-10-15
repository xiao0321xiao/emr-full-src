import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAssessment, getPublicSettings } from '@client/src/api';
import { scales } from '@client/src/data/scales';
import type { GetAssessmentResponse } from '@shared/api.interface';
import ReportContent from '@client/src/components/ReportContent';
import { printReport, exportImage, exportWord } from '@client/src/utils/reportExport';
import { Home, Printer, Image, FileText, Loader2, ArrowLeft } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';

const ReportPage: React.FC = () => {
  const { recordId } = useParams<{ recordId: string }>();
  const navigate = useNavigate();
  const [record, setRecord] = useState<GetAssessmentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<'image' | 'word' | null>(null);
  const [showReliability, setShowReliability] = useState(true);

  useEffect(() => {
    if (!recordId) {
      setError('缺少记录ID');
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);

    // 并行加载记录和全局设置
    Promise.all([
      getAssessment(recordId),
      getPublicSettings().catch((err: unknown) => {
        logger.warn('加载公开设置失败，使用默认值', err);
        return { allowAnonymous: true, enableReliability: true };
      }),
    ])
      .then(([data, settings]) => {
        if (cancelled) return;
        setRecord(data);
        setShowReliability(settings.enableReliability);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载测评报告失败', err);
        setError('加载失败，请稍后重试');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [recordId]);

  const scale = record ? scales[record.scaleKey] : null;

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
      await exportImage(scale, record);
      toast.success('图片已导出');
    } catch (err: unknown) {
      logger.error('导出图片失败', err);
      const msg = err instanceof Error ? err.message : '导出图片失败，请重试';
      toast.error(msg);
    } finally {
      setExporting(null);
    }
  };

  const handleExportWord = async () => {
    if (!record || !scale) return;
    setExporting('word');
    try {
      await exportWord(scale, record);
      toast.success('Word文档已导出');
    } catch (err) {
      logger.error('导出Word失败', err);
      toast.error('导出Word失败，请重试');
    } finally {
      setExporting(null);
    }
  };

  const handleGoHome = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-[#2b6cb0] animate-spin" />
          <p className="text-gray-600 text-[16px]">正在加载报告...</p>
        </div>
      </div>
    );
  }

  if (error || !record || !scale) {
    return (
      <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm p-8 text-center max-w-md">
          <p className="text-gray-600 text-[16px] mb-6">{error || '报告不存在'}</p>
          <button
            onClick={handleGoHome}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#2b6cb0] text-white rounded-lg hover:bg-[#2c5282] transition-colors"
          >
            <Home className="w-4 h-4" />
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7fafc] py-6 md:py-10">
      {/* 顶部操作栏 - 打印时隐藏 */}
      <div className="print:hidden max-w-[800px] mx-auto px-4 mb-6">
        <button
          onClick={handleGoHome}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-[#2b6cb0] transition-colors text-[15px]"
        >
          <ArrowLeft className="w-4 h-4" />
          返回首页
        </button>
      </div>

      {/* 报告内容 */}
      <div className="px-4">
        <ReportContent
          scaleKey={record.scaleKey}
          scale={scale}
          record={record}
          showReliability={showReliability}
        />
      </div>

      {/* 底部操作按钮 - 打印时隐藏 */}
      <div className="print:hidden max-w-[800px] mx-auto px-4 mt-8 mb-10">
        <div className="bg-white rounded-lg shadow-sm p-4 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleGoHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-[15px] font-medium"
          >
            <Home className="w-4 h-4" />
            返回首页
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2b6cb0] text-white rounded-lg hover:bg-[#2c5282] transition-colors text-[15px] font-medium"
          >
            <Printer className="w-4 h-4" />
            打印报告
          </button>
          <button
            onClick={handleExportImage}
            disabled={exporting !== null}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#38a169] text-white rounded-lg hover:bg-[#2f855a] transition-colors text-[15px] font-medium disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {exporting === 'image' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Image className="w-4 h-4" />
            )}
            导出图片
          </button>
          <button
            onClick={handleExportWord}
            disabled={exporting !== null}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#dd6b20] text-white rounded-lg hover:bg-[#c05621] transition-colors text-[15px] font-medium disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {exporting === 'word' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileText className="w-4 h-4" />
            )}
            导出Word
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportPage;
