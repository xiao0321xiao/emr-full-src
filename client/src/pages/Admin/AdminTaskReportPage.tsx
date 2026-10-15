import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  useParams,
  useNavigate,
} from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  Printer,
  Download,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import { scales, type ScaleConfig } from '@client/src/data/scales';
import { getTaskParticipantAssessments, getTask } from '@client/src/api/index';
import type {
  AssessmentTask,
  GetAssessmentResponse,
} from '@shared/api.interface';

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
  return `${year}-${month}-${day} ${hour}:${min}`;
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
  return '#2b6cb0';
};

const getLevelSeverityRank = (level: string): number => {
  if (level.includes('重度') || level.includes('严重') || level.includes('极重')) return 4;
  if (level.includes('中度') || level.includes('阳性')) return 3;
  if (level.includes('轻度') || level.includes('中等') || level.includes('可能') || level.includes('临界')) return 2;
  return 1;
};

const formatDuration = (ms: number): string => {
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${sec}秒`;
  const min = Math.floor(sec / 60);
  const remainSec = sec % 60;
  return `${min}分${remainSec}秒`;
};

const AdminTaskReportPage: React.FC = () => {
  const { taskId, participantKey } = useParams<{ taskId: string; participantKey: string }>();
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [task, setTask] = useState<AssessmentTask | null>(null);
  const [records, setRecords] = useState<GetAssessmentResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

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

  const userName = records[0]?.userName || '';
  const gender = records[0]?.gender || '';
  const age = records[0]?.age || '';
  const testDate = records.length > 0 ? formatDate(records[0].createdAt) : '';

  // 找出最严重的量表，用于综合建议
  const mostSevere = records.reduce<GetAssessmentResponse | null>((prev, curr) => {
    if (!prev) return curr;
    return getLevelSeverityRank(curr.resultLevel) > getLevelSeverityRank(prev.resultLevel) ? curr : prev;
  }, null);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleExportImage = useCallback(async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `心理测评综合报告_${userName || '匿名'}_${testDate}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err: unknown) {
      logger.error('导出图片失败', err);
    } finally {
      setExporting(false);
    }
  }, [userName, testDate]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-12 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#2b6cb0' }} />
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
          <Button variant="outline" className="mt-4" onClick={() => navigate(`/admin/tasks/${taskId}`)}>
            <ArrowLeft className="h-4 w-4" />
            返回任务详情
          </Button>
        </div>
      </div>
    );
  }

  const reportNo = `BG${taskId ? taskId.slice(0, 8).toUpperCase() : '00000000'}`;

  return (
    <div className="min-h-screen py-6 px-4" style={{ backgroundColor: '#e8e8e8' }}>
      {/* 操作栏 */}
      <div className="mx-auto mb-4 flex justify-between gap-2 print:hidden" style={{ maxWidth: '800px' }}>
        <Button variant="outline" size="sm" onClick={() => navigate(`/admin/tasks/${taskId}`)}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          返回任务详情
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage} disabled={exporting}>
            <Download className="h-4 w-4 mr-1" />
            {exporting ? '导出中...' : '导出图片'}
          </Button>
        </div>
      </div>

      {/* 报告单主体 — A4 风格 */}
      <div
        ref={reportRef}
        className="mx-auto bg-white shadow-lg print:shadow-none print:m-0 print:w-full"
        style={{
          width: '100%',
          maxWidth: '800px',
          minHeight: '1132px',
          padding: '48px 56px',
          fontFamily: '"SimSun", "宋体", serif',
          color: '#1a1a1a',
        }}
      >
        {/* 顶部标题区 */}
        <div className="text-center mb-8" style={{ borderBottom: '2px solid #1a1a1a', paddingBottom: '16px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '4px', marginBottom: '4px' }}>
            心理测评结果报告单
          </h1>
          <p style={{ fontSize: '14px', color: '#555', letterSpacing: '2px' }}>
            PSYCHOLOGICAL ASSESSMENT REPORT
          </p>
          <div className="flex justify-between mt-3" style={{ fontSize: '13px', color: '#333' }}>
            <span>报告编号：{reportNo}</span>
            <span>第 1 页 / 共 1 页</span>
          </div>
        </div>

        {/* 个人信息区块 */}
        <div className="mb-6">
          <h2 style={{
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '8px',
            paddingLeft: '8px',
            borderLeft: '4px solid #2b6cb0',
          }}>
            【个人信息】
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <tbody>
              <tr>
                <td style={{ border: '1px solid #999', padding: '8px 12px', width: '12%', backgroundColor: '#f5f5f5', fontWeight: 600 }}>姓名</td>
                <td style={{ border: '1px solid #999', padding: '8px 12px', width: '21%' }}>{userName || '-'}</td>
                <td style={{ border: '1px solid #999', padding: '8px 12px', width: '12%', backgroundColor: '#f5f5f5', fontWeight: 600 }}>性别</td>
                <td style={{ border: '1px solid #999', padding: '8px 12px', width: '21%' }}>{gender || '-'}</td>
                <td style={{ border: '1px solid #999', padding: '8px 12px', width: '12%', backgroundColor: '#f5f5f5', fontWeight: 600 }}>年龄</td>
                <td style={{ border: '1px solid #999', padding: '8px 12px', width: '22%' }}>{age ? `${age}岁` : '-'}</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600 }}>测查项目</td>
                <td style={{ border: '1px solid #999', padding: '8px 12px' }} colSpan={3}>
                  {task?.name || '心理测评综合'}（共 {records.length} 项）
                </td>
                <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600 }}>测评日期</td>
                <td style={{ border: '1px solid #999', padding: '8px 12px' }}>{testDate || '-'}</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600 }}>测试地点</td>
                <td style={{ border: '1px solid #999', padding: '8px 12px' }} colSpan={2}>在线自评</td>
                <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600 }}>报告日期</td>
                <td style={{ border: '1px solid #999', padding: '8px 12px' }} colSpan={2}>{testDate || '-'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 测评结果区块 */}
        <div className="mb-6">
          <h2 style={{
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '8px',
            paddingLeft: '8px',
            borderLeft: '4px solid #2b6cb0',
          }}>
            【测评结果】
          </h2>

          {records.length === 0 ? (
            <p className="text-gray-500 text-center py-8">暂无测评记录</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {records.map((record, index) => {
                const scale = scales[record.scaleKey] as ScaleConfig | undefined;
                const levelColor = getLevelColor(record.resultLevel);
                const scaleName = scale?.name || record.scaleName;
                const totalScore = record.totalScore ?? 0;
                const scl90Special = scale?.specialReport === 'scl90';

                // 计算 SCL-90 汇总
                let scl90Summary: { totalAvg: number; positiveItems: number; positiveSymptomAvg: number } | null = null;
                if (scl90Special && record.answers && record.answers.length > 0) {
                  const total = record.answers.reduce((s: number, v: number) => s + v, 0);
                  const totalAvg = total / 90;
                  const positiveItems = record.answers.filter((s: number) => s >= 2).length;
                  const positiveSum = record.answers
                    .filter((s: number) => s >= 2)
                    .reduce((s: number, v: number) => s + v, 0);
                  const positiveSymptomAvg = positiveItems > 0 ? positiveSum / positiveItems : 0;
                  scl90Summary = { totalAvg, positiveItems, positiveSymptomAvg };
                }

                // 因子分
                const factorScores = record.factorScores || {};
                const factorEntries = scale?.factors
                  ? Object.entries(scale.factors).filter(([, f]: [string, { index?: number[]; desc?: string }]) =>
                      Array.isArray(f.index) && f.index.length > 0
                    )
                  : [];
                const hasFactors = factorEntries.length >= 2;

                // 计算判断标准文字
                const levels = scale?.scoreRule.levels ?? [];
                const judgmentStandard = levels.length > 0
                  ? levels.map((l: { min?: number; max?: number; level: string }) =>
                      `${l.min ?? 0}-${l.max ?? ''}分：${l.level}`
                    ).join('；')
                  : '';

                return (
                  <div
                    key={record.id}
                    style={{
                      border: '1px solid #888',
                      pageBreakInside: 'avoid',
                    }}
                  >
                    {/* 量表标题行 */}
                    <div style={{
                      padding: '8px 12px',
                      backgroundColor: '#eef3f9',
                      borderBottom: '1px solid #888',
                      fontSize: '15px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        backgroundColor: '#2b6cb0',
                        color: '#fff',
                        fontSize: '13px',
                        fontWeight: 700,
                      }}>
                        {index + 1}
                      </span>
                      <span>{scaleName}</span>
                      <span style={{
                        marginLeft: 'auto',
                        padding: '2px 10px',
                        borderRadius: '3px',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#fff',
                        backgroundColor: levelColor,
                      }}>
                        {record.resultLevel}
                      </span>
                    </div>

                    <div style={{ padding: '10px 12px', fontSize: '14px' }}>
                      {scl90Special && scl90Summary ? (
                        <>
                          {/* SCL-90 汇总指标 */}
                          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px' }}>
                            <tbody>
                              <tr>
                                <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', width: '16%', fontSize: '13px', fontWeight: 600 }}>总分</th>
                                <td style={{ border: '1px solid #aaa', padding: '5px 8px', width: '17%', textAlign: 'center' }}>{totalScore}</td>
                                <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', width: '17%', fontSize: '13px', fontWeight: 600 }}>总均分</th>
                                <td style={{ border: '1px solid #aaa', padding: '5px 8px', width: '17%', textAlign: 'center' }}>{scl90Summary.totalAvg.toFixed(2)}</td>
                                <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', width: '17%', fontSize: '13px', fontWeight: 600 }}>阳性项目数</th>
                                <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center' }}>{scl90Summary.positiveItems}</td>
                              </tr>
                              <tr>
                                <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', fontSize: '13px', fontWeight: 600 }}>阴性项目数</th>
                                <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center' }}>{90 - scl90Summary.positiveItems}</td>
                                <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', fontSize: '13px', fontWeight: 600 }}>阳性症状均分</th>
                                <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center' }} colSpan={3}>{scl90Summary.positiveSymptomAvg.toFixed(2)}</td>
                              </tr>
                            </tbody>
                          </table>

                          {/* 因子分对照表 */}
                          {hasFactors && (
                            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px' }}>
                              <thead>
                                <tr style={{ backgroundColor: '#f0f0f0' }}>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '18%', fontSize: '13px', fontWeight: 600 }}>因子名称</th>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '15%', fontSize: '13px', fontWeight: 600 }}>因子分</th>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '17%', fontSize: '13px', fontWeight: 600 }}>程度</th>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', fontWeight: 600 }}>简要说明</th>
                                </tr>
                              </thead>
                              <tbody>
                                {factorEntries.slice(0, 9).map(([name, f]) => {
                                  const score = factorScores[name] ?? 0;
                                  const itemCount = (f as { index?: number[] }).index?.length ?? 0;
                                  const avg = itemCount > 0 ? score / itemCount : score;
                                  const isHigh = avg >= 2;
                                  return (
                                    <tr key={name}>
                                      <td style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px' }}>{name}</td>
                                      <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', fontSize: '13px' }}>
                                        {typeof score === 'number' ? score.toFixed(0) : '-'}
                                        <span style={{ color: '#888', fontSize: '12px' }}> / {avg.toFixed(2)}</span>
                                      </td>
                                      <td style={{
                                        border: '1px solid #aaa',
                                        padding: '5px 8px',
                                        textAlign: 'center',
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        color: isHigh ? '#dc3545' : '#28a745',
                                      }}>
                                        {isHigh ? '阳性' : '阴性'}
                                      </td>
                                      <td style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '12px', color: '#555' }}>
                                        {(f as { desc?: string }).desc?.slice(0, 30) || '-'}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          )}
                        </>
                      ) : (
                        <>
                          {/* 通用量表结果表 */}
                          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '6px' }}>
                            <thead>
                              <tr style={{ backgroundColor: '#f0f0f0' }}>
                                <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '20%', fontSize: '13px', fontWeight: 600 }}>总分</th>
                                <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '25%', fontSize: '13px', fontWeight: 600 }}>得分范围</th>
                                <th style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', fontWeight: 600 }}>临床判断</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td style={{ border: '1px solid #aaa', padding: '6px 8px', textAlign: 'center', fontSize: '18px', fontWeight: 700, color: levelColor }}>
                                  {totalScore}
                                </td>
                                <td style={{ border: '1px solid #aaa', padding: '6px 8px', textAlign: 'center', fontSize: '13px', color: '#555' }}>
                                  0 - {scale?.scoreRule.maxScore ?? (scale?.questions?.length ?? 0) * Math.max((typeof scale?.optionType === 'number' ? scale.optionType : 2) - 1, 1)}
                                </td>
                                <td style={{ border: '1px solid #aaa', padding: '6px 8px', textAlign: 'center', fontSize: '14px', fontWeight: 600, color: levelColor }}>
                                  {record.resultLevel}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </>
                      )}

                      {/* 诊断描述 */}
                      {record.resultDiagnosis && (
                        <p style={{ fontSize: '13px', color: '#333', margin: '6px 0', lineHeight: 1.7 }}>
                          <span style={{ fontWeight: 600 }}>结论：</span>
                          {record.resultDiagnosis}
                        </p>
                      )}

                      {/* 判断标准 */}
                      {judgmentStandard && (
                        <p style={{ fontSize: '12px', color: '#777', margin: '4px 0', lineHeight: 1.6 }}>
                          判断标准：{judgmentStandard}
                        </p>
                      )}

                      {/* 完成时间 */}
                      <p style={{ fontSize: '12px', color: '#888', margin: '4px 0', textAlign: 'right' }}>
                        完成时间：{formatDateTime(record.createdAt)}
                        {record.durationMs ? `  用时：${formatDuration(record.durationMs)}` : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 综合建议 */}
        <div className="mb-6">
          <h2 style={{
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '8px',
            paddingLeft: '8px',
            borderLeft: '4px solid #2b6cb0',
          }}>
            【综合建议】
          </h2>
          <div style={{
            border: '1px solid #888',
            padding: '12px 14px',
            fontSize: '14px',
            lineHeight: 1.8,
            color: '#333',
          }}>
            {mostSevere?.resultSuggestion || records[0]?.resultSuggestion || (
              <>本次测评结果整体良好，建议保持规律作息，维持良好的心态，定期关注自身心理状态。</>
            )}
            <br />
            <span style={{ color: '#c53030', fontWeight: 600 }}>
              注：本测评结果仅供心理评估参考，不能替代专业精神科诊断。
              如有需要请及时前往正规医院心理科/精神科就诊，或寻求专业心理咨询师的帮助。
            </span>
          </div>
        </div>

        {/* 底部签名区 */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          paddingTop: '16px',
          borderTop: '1px solid #999',
          fontSize: '14px',
        }}>
          <div style={{ textAlign: 'right', lineHeight: 2 }}>
            <div>主试人：<span style={{ fontFamily: '"cursive", "楷体", serif', fontSize: '18px', marginLeft: '8px' }}>乐可</span></div>
            <div>报告日期：{testDate || '-'}</div>
          </div>
        </div>

        {/* 底部备注 */}
        <div style={{
          marginTop: '16px',
          padding: '8px 12px',
          backgroundColor: '#fafafa',
          borderLeft: '3px solid #999',
          fontSize: '12px',
          color: '#666',
          lineHeight: 1.7,
        }}>
          说明：本报告由心理测评系统自动生成，所有测评结果均基于受测者的自我报告。
          测评结果仅供临床参考，不作为诊断依据。心理诊断应由专业精神科医生结合面谈和临床观察综合判断。
        </div>
      </div>
    </div>
  );
};

export default AdminTaskReportPage;
