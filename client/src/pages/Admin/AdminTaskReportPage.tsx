import React, { useState, useCallback, useEffect, useRef } from 'react';
import { formatAge } from '@shared/utils/age';
import {
  useParams,
  useNavigate,
} from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  Printer,
  Image as ImageIcon,
  FileText,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import { scales, type ScaleConfig } from '@client/src/data/scales';
import { getTaskParticipantAssessments, getTask } from '@client/src/api/index';
import type {
  AssessmentTask,
  GetAssessmentResponse,
} from '@shared/api.interface';
import DoctorSignature from '@client/src/components/DoctorSignature';
import type { Doctor } from '@client/src/data/doctors';
import { exportA4PagedImages } from '@client/src/utils/export-a4-image';
import { exportNodeToDocx } from '@client/src/utils/export-html-to-docx';
import { toast } from 'sonner';

const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
};

const formatDateTime = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const sec = String(d.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${min}:${sec}`;
};

const getLevelColor = (level: string): string => {
  if (level.includes('阴性') || level.includes('无') || level.includes('正常') || level.includes('良好') || level.includes('筛查阴性')) {
    return '#28a745';
  }
  if (level.includes('轻度') || level.includes('中等') || level.includes('中度') || level.includes('可能') || level.includes('临界')) {
    return '#f0a020';
  }
  if (level.includes('重度') || level.includes('严重') || level.includes('阳性') || level.includes('高') || level.includes('极重')) {
    return '#dc3545';
  }
  return '#3182ce';
};

const getLevelSeverityRank = (level: string): number => {
  if (level.includes('重度') || level.includes('严重') || level.includes('极重')) return 4;
  if (level.includes('中度') || level.includes('阳性')) return 3;
  if (level.includes('轻度') || level.includes('中等') || level.includes('可能') || level.includes('临界')) return 2;
  return 1;
};

const buildSummaryConclusion = (records: GetAssessmentResponse[]): string => {
  if (records.length === 0) return '';
  const levels = records.map((r: GetAssessmentResponse) => r.resultLevel);
  const maxRank = Math.max(...levels.map((l: string) => getLevelSeverityRank(l)));
  const severeCount = records.filter(
    (r: GetAssessmentResponse) => getLevelSeverityRank(r.resultLevel) >= 3
  ).length;
  const totalCount = records.length;

  let levelDesc = '整体心理状态良好';
  if (maxRank >= 4) levelDesc = '存在较明显的心理症状';
  else if (maxRank >= 3) levelDesc = '存在一定程度的心理症状';
  else if (maxRank >= 2) levelDesc = '存在轻度心理困扰';

  const severeNames = records
    .filter((r: GetAssessmentResponse) => getLevelSeverityRank(r.resultLevel) >= 3)
    .map((r: GetAssessmentResponse) => {
      const scale = scales[r.scaleKey] as ScaleConfig | undefined;
      return scale?.name || r.scaleName;
    })
    .join('、');

  if (severeCount > 0 && severeNames) {
    return `本次共完成 ${totalCount} 项心理测评，${levelDesc}。其中${severeNames}等 ${severeCount} 项量表结果提示需重点关注，建议结合临床面谈进一步评估，必要时寻求专业心理干预或精神科诊疗。其余量表结果在正常范围内，总体可作为当前心理状态的参考依据。`;
  }
  return `本次共完成 ${totalCount} 项心理测评，${levelDesc}。各量表结果均在正常或轻度范围内，受测者当前心理状态基本稳定。建议保持规律作息与良好心态，定期关注自身心理健康，必要时可进行复查。`;
};

const AdminTaskReportPage: React.FC = () => {
  const { taskId, participantKey } = useParams<{ taskId: string; participantKey: string }>();
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [task, setTask] = useState<AssessmentTask | null>(null);
  const [records, setRecords] = useState<GetAssessmentResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [signDoctorName, setSignDoctorName] = useState<string>('乐可');
  const [exportingImage, setExportingImage] = useState(false);
  const [exportingWord, setExportingWord] = useState(false);

  const adminToken = typeof window !== 'undefined' ? localStorage.getItem('admin_token') || '' : '';

  useEffect(() => {
    if (!taskId || !participantKey || !adminToken) {
      setLoading(false);
      if (!adminToken) setError('请先登录管理员账号');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const taskPromise = getTask(taskId, adminToken).catch((err: unknown) => {
      logger.error('加载任务信息失败', err);
      return null;
    });

    const recordsPromise = getTaskParticipantAssessments(taskId, participantKey, adminToken)
      .then((res) => res.items)
      .catch((err: unknown) => {
        logger.error('加载测评记录失败', err);
        return [] as GetAssessmentResponse[];
      });

    Promise.all([taskPromise, recordsPromise])
      .then(([taskResult, recordResults]) => {
        if (cancelled) return;
        if (taskResult) setTask(taskResult);
        setRecords(recordResults);
        if (recordResults.length === 0) {
          setError('未找到该参与者的测评记录');
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载报告失败', err);
        const axiosErr = err as {
          response?: { status?: number; data?: { error?: { message?: string } } };
        };
        if (axiosErr.response?.status === 401) {
          setError('登录已过期，请重新登录');
        } else {
          setError(axiosErr.response?.data?.error?.message || '加载失败，请稍后重试');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [taskId, participantKey, adminToken]);

  const firstRecord = records[0] ?? null;
  const userName = firstRecord?.userName || '';
  const gender = firstRecord?.gender || '';
  const age = firstRecord?.age || '';
  const patientNo = firstRecord?.id?.slice(-8) || '-';
  const testDate = firstRecord ? formatDate(firstRecord.createdAt) : '';
  const reportDate = formatDate(new Date().toISOString());

  const summaryConclusion = buildSummaryConclusion(records);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleExportImage = useCallback(async () => {
    if (!reportRef.current) return;
    setExportingImage(true);
    try {
      await exportA4PagedImages(reportRef.current, {
        fileName: `心理测评综合报告_${userName || '未命名'}.png`,
      });
      toast.success('导出图片成功');
    } catch (err: unknown) {
      logger.error('导出图片失败', err);
      toast.error('导出图片失败，请稍后重试');
    } finally {
      setExportingImage(false);
    }
  }, [userName]);

  const handleExportWord = useCallback(async () => {
    if (!reportRef.current) return;
    setExportingWord(true);
    try {
      await exportNodeToDocx(reportRef.current, {
        fileName: `心理测评综合报告_${userName || '未命名'}.docx`,
        orientation: 'portrait',
        margins: { top: 1134, right: 1134, bottom: 1134, left: 1134 },
      });
      toast.success('导出 Word 成功');
    } catch (err: unknown) {
      logger.error('导出 Word 失败', err);
      toast.error('导出 Word 失败，请稍后重试');
    } finally {
      setExportingWord(false);
    }
  }, [userName]);

  const handleSignSelect = useCallback((doc: Doctor) => {
    setSignDoctorName(doc.name);
  }, []);

  const handleSignRevoke = useCallback(() => {
    setSignDoctorName('');
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-12 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#3182ce' }} />
          <p className="text-gray-500">加载报告中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-6 text-center shadow-sm">
          <p className="text-gray-600">{error}</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate('/admin/tasks')}>
            <ArrowLeft className="h-4 w-4" />
            返回任务管理
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="combined-report-page min-h-screen py-6 px-4" style={{ backgroundColor: '#e8e8e8' }}>
      {/* 操作栏 */}
      <div className="mx-auto mb-4 flex justify-between gap-2 print:hidden" style={{ maxWidth: '800px' }}>
        <Button variant="outline" size="sm" onClick={() => navigate('/admin/tasks')}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          返回任务管理
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage} disabled={exportingImage}>
            <ImageIcon className="h-4 w-4 mr-1" />
            {exportingImage ? '导出中...' : '导出图片'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportWord} disabled={exportingWord}>
            <FileText className="h-4 w-4 mr-1" />
            {exportingWord ? '导出中...' : '导出Word'}
          </Button>
        </div>
      </div>

      {/* 报告单主体 — A4 风格，显示/打印/导出图片/导出 Word 共用此 DOM */}
      <div
        ref={reportRef}
        className="combined-report mx-auto bg-white shadow-lg"
        style={{
          width: '100%',
          maxWidth: '800px',
          minHeight: '1132px',
          padding: '48px 56px',
          fontFamily: '"SimSun", "宋体", serif',
          color: '#1a1a1a',
          boxSizing: 'border-box',
        }}
      >
        {/* 顶部标题 */}
        <h1
          style={{
            fontSize: '26px',
            fontWeight: 700,
            textAlign: 'center',
            letterSpacing: '4px',
            marginBottom: '24px',
            marginTop: 0,
            color: '#1a1a1a',
          }}
        >
          心理测评综合报告
        </h1>

        {/* 患者信息行 */}
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '14px',
            tableLayout: 'fixed',
            marginBottom: '24px',
          }}
        >
          <tbody>
            <tr>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  width: '12%',
                  backgroundColor: '#f5f5f5',
                  fontWeight: 600,
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
              >
                姓名
              </td>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  width: '20%',
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
              >
                {userName || '-'}
              </td>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  width: '10%',
                  backgroundColor: '#f5f5f5',
                  fontWeight: 600,
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
              >
                性别
              </td>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  width: '10%',
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
              >
                {gender || '-'}
              </td>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  width: '10%',
                  backgroundColor: '#f5f5f5',
                  fontWeight: 600,
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
              >
                年龄
              </td>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  width: '10%',
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
              >
                {formatAge(age)}
              </td>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  width: '12%',
                  backgroundColor: '#f5f5f5',
                  fontWeight: 600,
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
              >
                就诊号
              </td>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  width: '16%',
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
              >
                {patientNo}
              </td>
            </tr>
            <tr>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  backgroundColor: '#f5f5f5',
                  fontWeight: 600,
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
              >
                报告日期
              </td>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
                colSpan={3}
              >
                {reportDate}
              </td>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  backgroundColor: '#f5f5f5',
                  fontWeight: 600,
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
              >
                测评项目
              </td>
              <td
                style={{
                  border: '1px solid #999',
                  padding: '8px 12px',
                  textAlign: 'center',
                  verticalAlign: 'middle',
                }}
                colSpan={3}
              >
                {task?.name || '心理测评综合'}（共 {records.length} 项）
              </td>
            </tr>
          </tbody>
        </table>

        {/* 汇总表 */}
        <div style={{ marginBottom: '24px' }}>
          <h2
            style={{
              fontSize: '16px',
              fontWeight: 700,
              marginBottom: '8px',
              paddingLeft: '8px',
              borderLeft: '4px solid #3182ce',
            }}
          >
            测评结果汇总
          </h2>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              tableLayout: 'fixed',
            }}
          >
            <thead>
              <tr style={{ backgroundColor: '#f0f0f0' }}>
                <th
                  style={{
                    border: '1px solid #999',
                    padding: '6px 4px',
                    width: '6%',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  序号
                </th>
                <th
                  style={{
                    border: '1px solid #999',
                    padding: '6px 6px',
                    width: '20%',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  量表名称
                </th>
                <th
                  style={{
                    border: '1px solid #999',
                    padding: '6px 4px',
                    width: '14%',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  总分/标准分
                </th>
                <th
                  style={{
                    border: '1px solid #999',
                    padding: '6px 4px',
                    width: '14%',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  严重程度
                </th>
                <th
                  style={{
                    border: '1px solid #999',
                    padding: '6px 6px',
                    width: '30%',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  结果解读摘要
                </th>
                <th
                  style={{
                    border: '1px solid #999',
                    padding: '6px 4px',
                    width: '16%',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  测评时间
                </th>
              </tr>
            </thead>
            <tbody>
              {records.map((record, index) => {
                const scale = scales[record.scaleKey] as ScaleConfig | undefined;
                const scaleName = scale?.name || record.scaleName;
                const totalScore = record.totalScore ?? 0;
                const levelColor = getLevelColor(record.resultLevel);
                const summary = record.resultDiagnosis
                  || record.resultSuggestion?.slice(0, 60)
                  || '结果在正常范围内';
                const testTime = formatDateTime(record.createdAt);

                return (
                  <tr key={record.id} style={{ pageBreakInside: 'avoid' }}>
                    <td
                      style={{
                        border: '1px solid #999',
                        padding: '6px 4px',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                      }}
                    >
                      {index + 1}
                    </td>
                    <td
                      style={{
                        border: '1px solid #999',
                        padding: '6px 6px',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        fontWeight: 600,
                        fontSize: '13px',
                        lineHeight: 1.4,
                      }}
                    >
                      {scaleName}
                    </td>
                    <td
                      style={{
                        border: '1px solid #999',
                        padding: '6px 4px',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        fontWeight: 600,
                        fontSize: '14px',
                        color: levelColor,
                      }}
                    >
                      {totalScore}
                    </td>
                    <td
                      style={{
                        border: '1px solid #999',
                        padding: '6px 4px',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        fontWeight: 600,
                        color: levelColor,
                      }}
                    >
                      {record.resultLevel}
                    </td>
                    <td
                      style={{
                        border: '1px solid #999',
                        padding: '6px 8px',
                        textAlign: 'left',
                        verticalAlign: 'middle',
                        fontSize: '12px',
                        lineHeight: 1.6,
                        color: '#333',
                      }}
                    >
                      {summary}
                    </td>
                    <td
                      style={{
                        border: '1px solid #999',
                        padding: '6px 4px',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        fontSize: '12px',
                        color: '#555',
                        lineHeight: 1.4,
                      }}
                    >
                      {testTime}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 综合结论 */}
        <div style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '16px',
              fontWeight: 700,
              marginBottom: '8px',
              paddingLeft: '8px',
              borderLeft: '4px solid #3182ce',
            }}
          >
            综合结论
          </h2>
          <div
            style={{
              border: '1px solid #999',
              padding: '12px 16px',
              fontSize: '14px',
              lineHeight: 1.8,
              color: '#333',
              textIndent: '2em',
              backgroundColor: '#fafafa',
            }}
          >
            {summaryConclusion}
            <br />
            <span style={{ color: '#c53030', fontWeight: 600, textIndent: 0, display: 'block', marginTop: '6px' }}>
              注：本测评结果仅供心理评估参考，不能替代专业精神科诊断。如有需要请及时前往正规医院心理科/精神科就诊，或寻求专业心理咨询师的帮助。
            </span>
          </div>
        </div>

        {/* 签名区 — 主试人标题与报告日期同一行顶部对齐，无下横线，签名紧贴标题 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            paddingTop: '16px',
            marginTop: 'auto',
            fontSize: '14px',
            pageBreakInside: 'avoid',
          }}
        >
          {/* 左：主试人 + 签名（无横线） */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ fontWeight: 600, color: '#1a1a1a', marginBottom: '4px', lineHeight: 1.2 }}>
              主试人：
            </span>
            <div style={{ display: 'flex', alignItems: 'center', minHeight: '36px' }}>
              <DoctorSignature
                doctorName={signDoctorName || ''}
                showImage={!!signDoctorName}
                editable
                buttonMode
                label="选择主试人"
                size="md"
                onSelect={handleSignSelect}
                onRevoke={handleSignRevoke}
              />
            </div>
          </div>
          {/* 右：报告日期 — 与主试人同一基线顶部对齐 */}
          <div style={{ lineHeight: 1.2, color: '#333', paddingTop: 0 }}>
            <span style={{ fontWeight: 600 }}>报告日期：</span>
            {reportDate}
          </div>
        </div>

        {/* 底部说明 */}
        <div
          style={{
            marginTop: '24px',
            padding: '8px 12px',
            backgroundColor: '#fafafa',
            borderLeft: '3px solid #999',
            fontSize: '12px',
            color: '#666',
            lineHeight: 1.6,
          }}
        >
          说明：本报告由心理测评系统自动生成，所有测评结果均基于受测者的自我报告。测评结果仅供临床参考，不作为诊断依据。心理诊断应由专业精神科医生结合面谈和临床观察综合判断。
        </div>
      </div>

      {/* 打印样式 — 与显示页 DOM 共用，只加页面级样式 */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 20mm;
          }
          body {
            background: #fff !important;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .combined-report-page {
            background: #fff !important;
            padding: 0 !important;
            margin: 0 !important;
            min-height: auto !important;
          }
          .combined-report-page .print\\:hidden {
            display: none !important;
          }
          .combined-report {
            box-shadow: none !important;
            width: 100% !important;
            max-width: 100% !important;
            min-height: auto !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .combined-report table {
            page-break-inside: auto;
          }
          .combined-report tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminTaskReportPage;
