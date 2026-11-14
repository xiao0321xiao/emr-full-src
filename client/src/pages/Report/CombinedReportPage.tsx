import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getAssessment, adminGetAssessment } from '@client/src/api';
import type { GetAssessmentResponse } from '@shared/api.interface';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';
import { exportNodeToDocx } from '@client/src/utils/export-html-to-docx';
import { Printer, Image, FileText, ArrowLeft, Loader2, AlertTriangle } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { generateReportNo } from '@client/src/utils/reportExport';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';

const PAGE_PADDING_MM = 20;
const PAGE_WIDTH_PX = 794;

function formatDateStr(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}年${m}月${day}日`;
}

function formatDateTimeStr(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${hh}:${mm}`;
}

function getLevelColor(level: string): string {
  const lv = level || '';
  if (lv.includes('重度') || lv.includes('严重') || lv.includes('极重')) return '#c53030';
  if (lv.includes('中度')) return '#dd6b20';
  if (lv.includes('轻度') || lv.includes('轻微') || lv.includes('可疑')) return '#d69e2e';
  if (lv.includes('正常') || lv.includes('无') || lv.includes('阴性')) return '#38a169';
  return '#2b6cb0';
}

function buildSummary(records: GetAssessmentResponse[]): string {
  if (records.length === 0) return '';
  const total = records.length;
  const abnormal = records.filter((r) => {
    const lv = r.resultLevel || '';
    return lv.includes('轻度') || lv.includes('中度') || lv.includes('重度') || lv.includes('严重') || lv.includes('可疑') || lv.includes('阳性');
  });
  const normalCount = total - abnormal.length;
  if (normalCount === total) {
    return `本次共完成 ${total} 项心理测评，各量表结果均在正常范围内，未发现明显心理异常。建议保持健康的生活方式，定期进行心理自查。`;
  }
  const severe = abnormal.filter((r) => {
    const lv = r.resultLevel || '';
    return lv.includes('重度') || lv.includes('严重') || lv.includes('极重');
  });
  const moderate = abnormal.filter((r) => {
    const lv = r.resultLevel || '';
    return lv.includes('中度');
  });
  const mild = abnormal.filter((r) => {
    const lv = r.resultLevel || '';
    return lv.includes('轻度') || lv.includes('轻微') || lv.includes('可疑') || lv.includes('阳性');
  });
  const scaleNames = abnormal.slice(0, 3).map((r) => r.scaleName).join('、');
  const more = abnormal.length > 3 ? `等 ${abnormal.length} 个量表` : '';
  let detail = '';
  if (severe.length > 0) {
    detail = `其中 ${severe.map((r) => r.scaleName).join('、')} 提示重度水平，建议尽快寻求专业心理干预或精神科就诊。`;
  } else if (moderate.length > 0) {
    detail = `其中 ${moderate.map((r) => r.scaleName).join('、')} 提示中度水平，建议结合心理咨询进行系统干预。`;
  } else if (mild.length > 0) {
    detail = `以轻度症状为主，建议关注情绪变化，必要时寻求心理咨询支持。`;
  }
  return `本次共完成 ${total} 项心理测评，${scaleNames}${more}结果显示存在不同程度的心理症状。${detail}以上结果仅供临床参考，具体诊断请结合临床访谈。`;
}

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
  }, [idsParam, from]);

  const firstRecord = records[0] || null;
  const reportNo = useMemo(() => generateReportNo(), [firstRecord?.id]);
  const summary = useMemo(() => buildSummary(records), [records]);

  const doctorName = profile?.name || '乐可';
  const signatureUrl = getDoctorSignature(doctorName);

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
        fileName: `${firstRecord?.userName || '患者'}-心理测评综合报告`,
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
        fileName: `${firstRecord?.userName || '患者'}-心理测评综合报告`,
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
  const reportDateStr = formatDateStr(new Date().toISOString());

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
        <div
          ref={reportRef}
          style={{
            background: '#fff',
            borderRadius: '8px',
            padding: `${PAGE_PADDING_MM}mm`,
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            position: 'relative',
            color: '#1a202c',
            fontSize: '14px',
            lineHeight: 1.8,
          }}
        >
          {/* 编号 */}
          <div style={{ textAlign: 'right', fontSize: '13px', color: '#718096', marginBottom: '8px' }}>
            编号：{reportNo}
          </div>

          {/* 标题 */}
          <div
            style={{
              fontSize: '26px',
              fontWeight: 'bold',
              textAlign: 'center',
              color: '#1a202c',
              letterSpacing: '4px',
              marginBottom: '20px',
            }}
          >
            心理测评综合报告
          </div>

          {/* 患者信息 */}
          <div
            style={{
              fontSize: '14px',
              color: '#2d3748',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px 32px',
              borderBottom: '1px solid #e2e8f0',
              paddingBottom: '16px',
              marginBottom: '24px',
            }}
          >
            <span>姓名：{patientName}</span>
            <span>性别：{firstRecord.gender || '-'}</span>
            <span>年龄：{firstRecord.age ? `${firstRecord.age} 岁` : '-'}</span>
            <span>就诊号：{clinicRecordId || firstRecord.clinicRecordId || '-'}</span>
          </div>

          {/* 测评结果汇总表 */}
          <div style={{ marginBottom: '28px' }}>
            <div
              style={{
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#1a202c',
                marginBottom: '12px',
              }}
            >
              一、测评结果汇总
            </div>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13px',
                lineHeight: 1.6,
              }}
            >
              <thead>
                <tr style={{ background: '#f7fafc' }}>
                  <th style={thStyle}>序号</th>
                  <th style={{ ...thStyle, textAlign: 'left' }}>量表名称</th>
                  <th style={thStyle}>总分（标准分）</th>
                  <th style={thStyle}>严重程度</th>
                  <th style={{ ...thStyle, textAlign: 'left' }}>结果解读摘要</th>
                  <th style={thStyle}>测评时间</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record, idx) => {
                  const levelColor = getLevelColor(record.resultLevel || '');
                  return (
                    <tr key={record.id}>
                      <td style={tdStyleCenter}>{idx + 1}</td>
                      <td style={tdStyleLeft}>{record.scaleName}</td>
                      <td style={tdStyleCenter}>{record.totalScore}</td>
                      <td style={{ ...tdStyleCenter, color: levelColor, fontWeight: 600 }}>
                        {record.resultLevel || '-'}
                      </td>
                      <td style={{ ...tdStyleLeft, color: '#4a5568' }}>
                        {record.resultDiagnosis || '-'}
                      </td>
                      <td style={{ ...tdStyleCenter, fontSize: '12px', color: '#718096' }}>
                        {formatDateTimeStr(record.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 综合结论 */}
          <div style={{ marginBottom: '40px' }}>
            <div
              style={{
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#1a202c',
                marginBottom: '12px',
              }}
            >
              二、综合结论
            </div>
            <div
              style={{
                fontSize: '14px',
                color: '#2d3748',
                lineHeight: 2,
                textIndent: '2em',
                padding: '12px 16px',
                background: '#f7fafc',
                borderRadius: '6px',
                borderLeft: '3px solid #2b6cb0',
              }}
            >
              {summary}
            </div>
          </div>

          {/* 签名区 */}
          <div
            style={{
              marginTop: '28px',
              paddingTop: '20px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: '480px',
                padding: '12px 16px',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                background: '#fafafa',
                fontSize: '14px',
                color: '#2d3748',
                display: 'flex',
                alignItems: 'flex-start',
              }}
            >
              {/* 标签列：两个标签各占一行，宽 96px */}
              <div style={{ width: '96px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ height: '40px', lineHeight: '40px' }}>主试人：</div>
                <div style={{ lineHeight: '20px' }}>报告日期：</div>
              </div>
              {/* 值列：签名图 + 日期文字，宽度由日期文字决定 */}
              <div style={{ position: 'relative', display: 'inline-block', minWidth: 0 }}>
                {/* 签名图：绝对定位在日期文字上方，居中于值列宽度（即日期文字宽度） */}
                {signatureUrl && (
                  <img
                    src={signatureUrl}
                    alt="签名"
                    style={{
                      position: 'absolute',
                      bottom: '100%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      maxHeight: '40px',
                      maxWidth: 'none',
                      height: '40px',
                      objectFit: 'contain',
                      pointerEvents: 'none',
                      display: 'block',
                      marginBottom: '2px',
                    }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                {/* 日期文字：决定值列宽度 */}
                <div style={{ whiteSpace: 'nowrap', lineHeight: '20px', paddingTop: '24px' }}>
                  {reportDateStr}
                </div>
              </div>
            </div>
          </div>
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

const thStyle: React.CSSProperties = {
  padding: '8px 10px',
  border: '1px solid #cbd5e0',
  fontWeight: 600,
  fontSize: '13px',
  color: '#2d3748',
  background: '#edf2f7',
  textAlign: 'center',
  whiteSpace: 'nowrap',
};

const tdStyleCenter: React.CSSProperties = {
  padding: '8px 10px',
  border: '1px solid #e2e8f0',
  textAlign: 'center',
  verticalAlign: 'middle',
};

const tdStyleLeft: React.CSSProperties = {
  padding: '8px 10px',
  border: '1px solid #e2e8f0',
  textAlign: 'left',
  verticalAlign: 'middle',
};

export default CombinedReportPage;
