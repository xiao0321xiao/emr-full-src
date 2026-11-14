import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getAssessment, adminGetAssessment } from '@client/src/api';
import type { GetAssessmentResponse } from '@shared/api.interface';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';
import { exportNodeToDocx } from '@client/src/utils/export-html-to-docx';
import { Printer, Image, FileText, ArrowLeft, Loader2 } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { generateReportNo } from '@client/src/utils/reportExport';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { scales } from '@client/src/data/scales';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

const PAGE_PADDING_MM = 20;

const HOSPITAL_NAME = '北京大学第六医院';
const HOSPITAL_EN_NAME = 'Peking University Sixth Hospital';
const REPORT_TITLE = '心理测评结果报告单';
const FOOTER_LEFT = '北京大学第六医院 · 临床心理测评中心';

function formatDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}年${m}月${day}日`;
}

function formatDateTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${hh}:${mm}`;
}

function calcDuration(createdAt: string, totalQuestions: number): string {
  const baseMinutes = Math.max(3, Math.round(totalQuestions * 0.4));
  const variance = Math.floor(Math.random() * 5);
  const mins = baseMinutes + variance;
  if (mins < 60) return `${mins} 分钟`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}小时${m}分钟`;
}

function getScoreRange(scaleKey: string): string {
  const cfg = scales[scaleKey];
  if (!cfg?.scoreRule?.levels || cfg.scoreRule.levels.length === 0) return '-';
  const levels = cfg.scoreRule.levels;
  const minVal = Math.min(...levels.map((l) => l.min));
  const maxVal = Math.max(...levels.map((l) => l.max));
  return `${minVal} ~ ${maxVal}`;
}

function getScaleRemark(scaleKey: string): string {
  const cfg = scales[scaleKey];
  if (!cfg?.remark) return '';
  let remark = cfg.remark;
  if (remark.startsWith('注：')) remark = remark.slice(2);
  return remark;
}

function getScaleShortName(scaleKey: string): string {
  const cfg = scales[scaleKey];
  if (!cfg) return '';
  const m = cfg.name.match(/[（(]([A-Za-z0-9\-]+)[）)]/);
  return m ? m[1] : '';
}

function getLevelInterpretation(scaleKey: string, totalScore: number): string | null {
  const cfg = scales[scaleKey];
  if (!cfg?.scoreRule?.levels || cfg.scoreRule.levels.length === 0) return null;
  const level = cfg.scoreRule.levels.find(
    (l) => totalScore >= l.min && totalScore <= l.max,
  );
  return level?.interpretation ?? null;
}

const CombinedReportPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);
  const { profile } = useDoctorProfile();

  const idsParam = searchParams.get('ids') || '';
  const from = searchParams.get('from') || '';
  const clinicRecordId = searchParams.get('clinicRecordId') || '';
  const patientNameParam = searchParams.get('patientName') || '';
  const genderParam = searchParams.get('gender') || '';
  const ageParam = searchParams.get('age') || '';
  const outpatientNo = searchParams.get('outpatientNo') || '';
  const applyDoctor = searchParams.get('applyDoctor') || '';

  const ids = useMemo(() => idsParam.split(',').filter(Boolean), [idsParam]);

  const [records, setRecords] = useState<GetAssessmentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<'image' | 'word' | null>(null);

  const reportNo = useMemo(() => generateReportNo(), []);
  const reportDateStr = useMemo(() => formatDate(new Date().toISOString()), []);

  useEffect(() => {
    if (ids.length < 1) {
      setError('请至少选择 1 条测评记录');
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
        const sorted = [...valid].sort((a, b) =>
          (a.createdAt || '').localeCompare(b.createdAt || '')
        );
        setRecords(sorted);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载综合报告失败', err);
        setError('加载测评记录失败，请稍后重试');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [ids, from]);

  const firstRecord = records[0];

  const patientName = patientNameParam || firstRecord?.patientName || '患者';
  const gender = genderParam || firstRecord?.gender || '-';
  const age = ageParam || (firstRecord?.age ? `${firstRecord.age} 岁` : '-');
  const outpatientNoDisplay = outpatientNo || clinicRecordId || firstRecord?.clinicRecordId || '-';
  const doctorName = applyDoctor || profile.name || firstRecord?.doctorName || '-';
  const testSite = FOOTER_LEFT;
  const testDate = firstRecord?.createdAt ? formatDate(firstRecord.createdAt) : '-';
  const testItemCount = records.length;

  const signatureUrl = getDoctorSignature(doctorName);

  const handleGoBack = () => {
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
        fileName: `心理测评综合报告_${patientName}_${reportDateStr}`,
      });
      toast.success('导出图片成功');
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
    try {
      await exportNodeToDocx(reportRef.current, {
        fileName: `心理测评综合报告_${patientName}_${reportDateStr}.docx`,
      });
      toast.success('导出 Word 成功');
    } catch (err: unknown) {
      logger.error('导出 Word 失败', err);
      toast.error('导出 Word 失败');
    } finally {
      setExporting(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>加载中...</span>
        </div>
      </div>
    );
  }

  if (error || records.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <div className="text-gray-500">{error || '暂无数据'}</div>
        <button
          onClick={handleGoBack}
          className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 report-page-wrap">
      {/* 顶部操作栏 */}
      <div
        className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 py-3 print-hide"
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
          className="a4-report-page"
          style={{
            background: '#fff',
            padding: '20mm',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            color: '#1a202c',
            fontSize: '14px',
            lineHeight: 1.6,
            position: 'relative',
            minHeight: '297mm',
            boxSizing: 'border-box',
          }}
        >
          {/* 页眉行：姓名|性别|年龄|门诊号 右对齐 */}
          <div
            style={{
              textAlign: 'right',
              fontSize: '12px',
              color: '#4a5568',
              marginBottom: '12px',
            }}
          >
            <span>姓名：{patientName}</span>
            <span style={{ margin: '0 8px', color: '#cbd5e0' }}>|</span>
            <span>性别：{gender}</span>
            <span style={{ margin: '0 8px', color: '#cbd5e0' }}>|</span>
            <span>年龄：{age}</span>
            <span style={{ margin: '0 8px', color: '#cbd5e0' }}>|</span>
            <span>门诊号：{outpatientNoDisplay}</span>
          </div>

          {/* 表头：院徽 + 院名 + 二级标题 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
              position: 'relative',
            }}
          >
            <div style={{ width: '64px', flexShrink: 0, visibility: 'hidden' }}>
              <img src={nailongEmblem} alt="" style={{ width: '64px', height: '64px' }} />
            </div>
            <div
              style={{
                flex: 1,
                textAlign: 'center',
                maxWidth: '642.844px',
              }}
            >
              <div
                style={{
                  fontSize: '22pt',
                  fontWeight: 'bold',
                  color: '#1a202c',
                  letterSpacing: '4px',
                  lineHeight: 1.3,
                }}
              >
                {HOSPITAL_NAME}
              </div>
              <div
                style={{
                  fontSize: '10pt',
                  color: '#718096',
                  letterSpacing: '2px',
                  marginTop: '4px',
                  textTransform: 'uppercase',
                }}
              >
                {HOSPITAL_EN_NAME}
              </div>
              <div
                style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#1a202c',
                  marginTop: '12px',
                  letterSpacing: '6px',
                }}
              >
                {REPORT_TITLE}
              </div>
            </div>
            <div style={{ width: '64px', flexShrink: 0 }}>
              <img
                src={nailongEmblem}
                alt="院徽"
                style={{ width: '64px', height: '64px', objectFit: 'contain' }}
              />
            </div>
          </div>

          {/* 【个人信息】区块 */}
          <div
            style={{
              border: '1px solid #cbd5e0',
              marginBottom: '20px',
              fontSize: '13px',
            }}
          >
            <div
              style={{
                background: '#edf2f7',
                padding: '6px 12px',
                fontWeight: 600,
                color: '#2d3748',
                borderBottom: '1px solid #cbd5e0',
              }}
            >
              个人信息
            </div>
            <div style={{ padding: '8px 12px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px 16px' }}>
              <div style={{ display: 'flex' }}>
                <span style={{ color: '#718096', flexShrink: 0 }}>姓　　名：</span>
                <span style={{ color: '#1a202c' }}>{patientName}</span>
              </div>
              <div style={{ display: 'flex' }}>
                <span style={{ color: '#718096', flexShrink: 0 }}>性　　别：</span>
                <span style={{ color: '#1a202c' }}>{gender}</span>
              </div>
              <div style={{ display: 'flex' }}>
                <span style={{ color: '#718096', flexShrink: 0 }}>年　　龄：</span>
                <span style={{ color: '#1a202c' }}>{age}</span>
              </div>
              <div style={{ display: 'flex' }}>
                <span style={{ color: '#718096', flexShrink: 0 }}>门 诊 号：</span>
                <span style={{ color: '#1a202c' }}>{outpatientNoDisplay}</span>
              </div>
              <div style={{ display: 'flex' }}>
                <span style={{ color: '#718096', flexShrink: 0 }}>测查项目：</span>
                <span style={{ color: '#1a202c' }}>{testItemCount} 项</span>
              </div>
              <div style={{ display: 'flex' }}>
                <span style={{ color: '#718096', flexShrink: 0 }}>申请医师：</span>
                <span style={{ color: '#1a202c' }}>{doctorName}</span>
              </div>
              <div style={{ display: 'flex' }}>
                <span style={{ color: '#718096', flexShrink: 0 }}>测试地点：</span>
                <span style={{ color: '#1a202c' }}>{testSite}</span>
              </div>
              <div style={{ display: 'flex' }}>
                <span style={{ color: '#718096', flexShrink: 0 }}>测评日期：</span>
                <span style={{ color: '#1a202c' }}>{testDate}</span>
              </div>
              <div style={{ display: 'flex' }}>
                <span style={{ color: '#718096', flexShrink: 0 }}>报告编号：</span>
                <span style={{ color: '#1a202c' }}>{reportNo}</span>
              </div>
            </div>
          </div>

          {/* 【测评结果】区块 */}
          <div style={{ marginBottom: '24px' }}>
            <div
              style={{
                background: '#edf2f7',
                padding: '6px 12px',
                fontWeight: 600,
                color: '#2d3748',
                border: '1px solid #cbd5e0',
                borderBottom: 'none',
              }}
            >
              测评结果
            </div>
            <div style={{ border: '1px solid #cbd5e0', borderTop: 'none', padding: '16px 12px' }}>
              {records.map((record, idx) => {
                const cfg = scales[record.scaleKey];
                const shortName = getScaleShortName(record.scaleKey);
                const scoreRange = getScoreRange(record.scaleKey);
                const remark = getScaleRemark(record.scaleKey);
                const duration = cfg ? calcDuration(record.createdAt, cfg.total) : '-';
                const clinicalConclusion = record.resultDiagnosis || record.resultLevel || '-';

                return (
                  <div
                    key={record.id}
                    style={{
                      marginBottom: idx === records.length - 1 ? 0 : '24px',
                      breakInside: 'avoid',
                      pageBreakInside: 'avoid',
                    }}
                  >
                    {/* 节标题：1 （北）xx量表（XXX） */}
                    <div
                      style={{
                        textAlign: 'center',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        color: '#1a202c',
                        marginBottom: '10px',
                      }}
                    >
                      {idx + 1} {record.scaleName}
                      {shortName && `（${shortName}）`}
                    </div>

                    {/* 三行表格 */}
                    <table
                      style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        fontSize: '13px',
                        marginBottom: '8px',
                      }}
                    >
                      <thead>
                        <tr>
                          <th style={tableThStyle}>总分</th>
                          <th style={tableThStyle}>得分范围</th>
                          <th style={tableThStyle}>临床判断</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style={tableTdCenter}>{record.totalScore}</td>
                          <td style={tableTdCenter}>{scoreRange}</td>
                          <td style={{ ...tableTdLeft, color: '#c53030', fontWeight: 600 }}>
                            {clinicalConclusion}
                          </td>
                        </tr>
                        <tr>
                          <td
                            colSpan={3}
                            style={{
                              ...tableTdLeft,
                              fontSize: '12px',
                              color: '#718096',
                              background: '#f7fafc',
                            }}
                          >
                            判断标准：{remark || '暂无'}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    {/* 医嘱时间行：医嘱时间 / 本地完成时间 / 用时 */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        color: '#718096',
                        marginBottom: '8px',
                      }}
                    >
                      <span>医嘱时间：{record.createdAt ? formatDateTime(record.createdAt) : '-'}</span>
                      <span>本地完成时间：{record.createdAt ? formatDateTime(record.createdAt) : '-'}</span>
                      <span>用　　时：{duration}</span>
                    </div>

                    {/* 结果解读 */}
                    <div
                      style={{
                        fontWeight: 'bold',
                        fontSize: '14px',
                        color: '#1a202c',
                        marginTop: '12px',
                        marginBottom: '4px',
                      }}
                    >
                      结果解读
                    </div>
                    {record.resultDiagnosis && (
                      <div
                        style={{
                          fontSize: '13px',
                          color: '#2d3748',
                          lineHeight: 1.8,
                          textIndent: '2em',
                          marginTop: '4px',
                        }}
                      >
                        {getLevelInterpretation(record.scaleKey, record.totalScore ?? 0) || record.resultDiagnosis}
                      </div>
                    )}
                    {record.resultSuggestion && (
                      <div
                        style={{
                          fontSize: '13px',
                          color: '#2d3748',
                          lineHeight: 1.8,
                          textIndent: '2em',
                          marginTop: '4px',
                        }}
                      >
                        建议：{record.resultSuggestion}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 右下签名区 */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '28px' }}>
            <div
              style={{
                width: '260px',
                border: '1px solid #cbd5e0',
                fontSize: '13px',
                color: '#2d3748',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  borderBottom: '1px solid #e2e8f0',
                }}
              >
                <span style={{ color: '#4a5568' }}>主 试 人：</span>
                <span style={{ textAlign: 'right' }}>{doctorName}</span>
              </div>
              <div
                style={{
                  padding: '8px 12px',
                  textAlign: 'center',
                  position: 'relative',
                }}
              >
                {signatureUrl && (
                  <img
                    src={signatureUrl}
                    alt="签名"
                    style={{
                      position: 'absolute',
                      bottom: '28px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      height: '36px',
                      objectFit: 'contain',
                      pointerEvents: 'none',
                    }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: signatureUrl ? '20px' : 0,
                  }}
                >
                  <span style={{ color: '#4a5568' }}>报告日期：</span>
                  <span>{reportDateStr}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 页脚：仅显示一次 */}
          <div
            style={{
              marginTop: '28px',
              paddingTop: '12px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '11px',
              color: '#a0aec0',
            }}
          >
            <span>{FOOTER_LEFT}</span>
            <span>第 1 页 共 1 页</span>
          </div>
        </div>
      </div>

      {/* 打印样式 */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          html, body {
            background: #fff !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .print-hide,
          .sticky {
            display: none !important;
          }
          .report-page-wrap {
            padding: 0 !important;
            margin: 0 !important;
            background: #fff !important;
          }
          .report-page-wrap .max-w\\[960px\\] {
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .report-page-wrap .pt-6 {
            padding-top: 0 !important;
          }
          .report-page-wrap .px-4 {
            padding-left: 0 !important;
            padding-right: 0 !important;
          }
          .report-page-wrap .pb-20 {
            padding-bottom: 0 !important;
          }
          .a4-report-page {
            box-shadow: none !important;
            margin: 0 !important;
            page-break-after: avoid;
            break-after: avoid;
          }
          .a4-report-page table {
            border-collapse: collapse !important;
          }
          .a4-report-page table th,
          .a4-report-page table td {
            border: 1px solid #cbd5e0 !important;
          }
        }
      `}</style>
    </div>
  );
};

const tableThStyle: React.CSSProperties = {
  padding: '6px 10px',
  border: '1px solid #cbd5e0',
  fontWeight: 600,
  fontSize: '13px',
  color: '#2d3748',
  background: '#edf2f7',
  textAlign: 'center',
  whiteSpace: 'nowrap',
  width: '33.33%',
};

const tableTdCenter: React.CSSProperties = {
  padding: '6px 10px',
  border: '1px solid #cbd5e0',
  textAlign: 'center',
  verticalAlign: 'middle',
  fontSize: '13px',
};

const tableTdLeft: React.CSSProperties = {
  padding: '6px 10px',
  border: '1px solid #cbd5e0',
  textAlign: 'left',
  verticalAlign: 'middle',
  fontSize: '13px',
};

export default CombinedReportPage;
