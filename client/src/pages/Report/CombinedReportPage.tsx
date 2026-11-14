import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getAssessment, adminGetAssessment } from '@client/src/api';
import { scales } from '@client/src/data/scales';
import type { GetAssessmentResponse } from '@shared/api.interface';
import type { ScaleConfig } from '@client/src/data/scales';
import ReportContent from '@client/src/components/ReportContent';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';
import { exportNodeToDocx } from '@client/src/utils/export-html-to-docx';
import { Printer, Image, FileText, ArrowLeft, Loader2, AlertTriangle } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { generateReportNo } from '@client/src/utils/reportExport';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';

const CombinedReportPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);
  const { profile } = useDoctorProfile();

  const idsParam = searchParams.get('ids') || '';
  const from = searchParams.get('from') || '';
  const clinicRecordId = searchParams.get('clinicRecordId') || '';
  const ids = useMemo(() => idsParam.split(',').filter(Boolean), [idsParam]);

  const [records, setRecords] = useState<GetAssessmentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<'image' | 'word' | null>(null);

  useEffect(() => {
    if (ids.length < 2) {
      setError('请至少选择 2 条测评记录');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const fetchFn = from === 'admin' ? adminGetAssessment : getAssessment;

    Promise.all(ids.map((id: string) => fetchFn(id)))
      .then((results: GetAssessmentResponse[]) => {
        if (cancelled) return;
        const valid = results.filter((r: GetAssessmentResponse | null) => !!r);
        if (valid.length === 0) {
          setError('未找到有效的测评记录');
          setLoading(false);
          return;
        }
        setRecords(valid);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载综合报告失败', err);
        setError('加载失败，请重试');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [idsParam]);

  const scaleList = useMemo(() => {
    return records
      .map((record: GetAssessmentResponse) => {
        const scale = scales[record.scaleKey];
        return scale ? { record, scale } : null;
      })
      .filter((item): item is { record: GetAssessmentResponse; scale: ScaleConfig } => !!item);
  }, [records]);

  const firstRecord = records[0] || null;
  const reportNo = useMemo(() => generateReportNo(), [firstRecord]);

  const handleGoBack = () => {
    if (from === 'admin') {
      navigate('/admin/records');
      return;
    }
    if (from === 'clinic' && clinicRecordId) {
      navigate(`/clinic/record/${clinicRecordId}`);
      return;
    }
    navigate(-1);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportImage = async () => {
    if (!reportRef.current) return;
    setExporting('image');
    try {
      await exportA4PagedImages(reportRef.current, {
        fileName: `${firstRecord?.userName || '患者'}-综合测评报告`,
      });
    } catch (err: unknown) {
      logger.error('导出图片失败', err);
      toast.error('导出图片失败');
    } finally {
      setExporting(null);
    }
  };

  const handleExportWord = async () => {
    if (!reportRef.current) return;
    setExporting('word');
    const restores: Array<() => void> = [];
    try {
      const canvases = Array.from(reportRef.current.querySelectorAll('canvas')) as HTMLCanvasElement[];
      for (const cv of canvases) {
        if (!cv.parentNode) continue;
        let dataUrl = '';
        try {
          dataUrl = cv.toDataURL('image/png');
        } catch (e) {
          logger.warn('canvas toDataURL 失败', e);
          continue;
        }
        const w = cv.offsetWidth || cv.width || 200;
        const h = cv.offsetHeight || cv.height || 200;
        const img = document.createElement('img');
        img.src = dataUrl;
        img.style.width = `${w}px`;
        img.style.height = `${h}px`;
        img.style.display = 'block';
        const parent = cv.parentNode;
        parent.replaceChild(img, cv);
        restores.push(() => parent.replaceChild(cv, img));
      }
      await exportNodeToDocx(reportRef.current, {
        fileName: `${firstRecord?.userName || '患者'}-综合测评报告`,
      });
    } catch (err: unknown) {
      logger.error('导出Word失败', err);
      toast.error('导出Word失败');
    } finally {
      for (const restore of restores) {
        try { restore(); } catch { /* noop */ }
      }
      setExporting(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3182ce' }} />
        <span className="ml-3 text-gray-500">加载中...</span>
      </div>
    );
  }

  if (error || !firstRecord) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
        <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
        <p className="text-gray-700 mb-6">{error || '暂无数据'}</p>
        <button
          onClick={handleGoBack}
          className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          返回
        </button>
      </div>
    );
  }

  const patientName = firstRecord.isAnonymous ? '匿名' : firstRecord.userName || '-';

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 顶部操作栏 */}
      <div
        className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 py-3"
        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
      >
        <div className="max-w-[960px] mx-auto flex items-center justify-between">
          <button
            onClick={handleGoBack}
            className="flex items-center gap-1 text-gray-600 hover:text-gray-800 text-[14px] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Printer className="w-4 h-4" />
              打印
            </button>
            <button
              onClick={handleExportImage}
              disabled={exporting !== null}
              className="flex items-center gap-1 px-3 py-1.5 text-[13px] border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {exporting === 'image' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Image className="w-4 h-4" />}
              导出图片
            </button>
            <button
              onClick={handleExportWord}
              disabled={exporting !== null}
              className="flex items-center gap-1 px-3 py-1.5 text-[13px] bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {exporting === 'word' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              导出Word
            </button>
          </div>
        </div>
      </div>

      {/* 报告内容 */}
      <div className="max-w-[960px] mx-auto pt-6 px-4">
        <div ref={reportRef}>
          {/* 综合报告头部 */}
          <div
            style={{
              background: '#fff',
              borderRadius: '8px',
              padding: '40px 60px 20px 60px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              position: 'relative',
            }}
          >
            <div style={{ textAlign: 'right', fontSize: '13px', color: '#666', marginBottom: '8px' }}>
              编号：{reportNo}
            </div>
            <div
              style={{
                fontSize: '26px',
                fontWeight: 'bold',
                textAlign: 'center',
                color: '#1a202c',
                letterSpacing: '4px',
                marginBottom: '8px',
              }}
            >
              心理测评综合报告单
            </div>
            <div
              style={{
                fontSize: '16px',
                textAlign: 'center',
                color: '#4a5568',
                marginBottom: '16px',
              }}
            >
              共 {scaleList.length} 个量表
            </div>
            <div
              style={{
                fontSize: '14px',
                color: '#333',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px 24px',
                borderBottom: '1px solid #e2e8f0',
                paddingBottom: '16px',
              }}
            >
              <span>姓名：{patientName}</span>
              <span>性别：{firstRecord.gender || '-'}</span>
              <span>年龄：{firstRecord.age || '-'}</span>
              <span>文化程度：{firstRecord.education || '-'}</span>
              <span>婚姻状况：{firstRecord.maritalStatus || '-'}</span>
            </div>
          </div>

          {/* 各量表分节 */}
          {scaleList.map((item: { record: GetAssessmentResponse; scale: ScaleConfig }, index: number) => {
            const isLast = index === scaleList.length - 1;
            return (
              <div
                key={item.record.id}
                style={{
                  background: '#fff',
                  borderRadius: '8px',
                  padding: '0 60px 20px 60px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  marginTop: '-1px',
                }}
              >
                {/* 量表分隔标题 */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '20px 0 12px 0',
                    pageBreakAfter: 'avoid',
                    breakAfter: 'avoid',
                  }}
                >
                  <div
                    style={{
                      width: '4px',
                      height: '20px',
                      background: '#2b6cb0',
                      borderRadius: '2px',
                    }}
                  />
                  <div
                    style={{
                      fontSize: '18px',
                      fontWeight: 'bold',
                      color: '#1a202c',
                    }}
                  >
                    {index + 1}. {item.scale.name}（{item.scale.key}）
                  </div>
                </div>
                <ReportContent
                  scaleKey={item.record.scaleKey}
                  scale={item.scale}
                  record={item.record}
                  showReliability={true}
                  hideHeader={true}
                  hideFooter={!isLast}
                  containerId={`report-content-${index}`}
                  signDoctorName={profile?.name || '乐可'}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 打印样式 */}
      <style>{`
        @media print {
          body {
            background: #fff !important;
          }
          .sticky { display: none !important; }
          .bg-gray-50 { background: #fff !important; }
          .max-w\\[960px\\] { max-width: 100% !important; }
          .pt-6 { padding-top: 0 !important; }
          .px-4 { padding-left: 0 !important; padding-right: 0 !important; }
          .pb-20 { padding-bottom: 0 !important; }
        }
      `}</style>
    </div>
  );
};

export default CombinedReportPage;
