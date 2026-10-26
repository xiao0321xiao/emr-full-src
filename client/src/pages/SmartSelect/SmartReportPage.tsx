import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  Printer,
  Download,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import { scales, type ScaleConfig } from '@client/src/data/scales';
import ReportContent from '@client/src/components/ReportContent';
import type { GetAssessmentResponse } from '@shared/api.interface';
import type { SmartScaleResult } from './SmartAssessPage';
import { Image } from '@client/src/components/ui/image';

const RESULTS_KEY = 'smart_assessment_results';

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
};

const formatDateTime = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const sec = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${min}:${sec}`;
};

const getLevelColor = (level: string): string => {
  if (
    level.includes('阴性') ||
    level.includes('无') ||
    level.includes('正常') ||
    level.includes('良好') ||
    level.includes('筛查阴性')
  ) {
    return '#28a745';
  }
  if (
    level.includes('轻度') ||
    level.includes('中等') ||
    level.includes('中度') ||
    level.includes('可能') ||
    level.includes('临界')
  ) {
    return '#f0a020';
  }
  if (
    level.includes('重度') ||
    level.includes('严重') ||
    level.includes('阳性') ||
    level.includes('高') ||
    level.includes('极重')
  ) {
    return '#dc3545';
  }
  return '#3182ce';
};

const getLevelSeverityRank = (level: string): number => {
  if (level.includes('重度') || level.includes('严重') || level.includes('极重'))
    return 4;
  if (level.includes('中度') || level.includes('阳性')) return 3;
  if (
    level.includes('轻度') ||
    level.includes('中等') ||
    level.includes('可能') ||
    level.includes('临界')
  )
    return 2;
  return 1;
};

const formatDuration = (ms: number): string => {
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${sec}秒`;
  const min = Math.floor(sec / 60);
  const remainSec = sec % 60;
  return `${min}分${remainSec}秒`;
};

const SmartReportPage: React.FC = () => {
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<SmartScaleResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const now = useMemo(() => new Date(), []);
  const testDateTime = formatDateTime(now);
  const reportDate = formatDate(now);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(RESULTS_KEY);
      if (stored) {
        const data: SmartScaleResult[] = JSON.parse(stored);
        setResults(data);
      } else {
        setError('未找到测评结果');
      }
    } catch (err: unknown) {
      logger.error('读取测评结果失败', err);
      setError('读取测评结果失败');
    } finally {
      setLoading(false);
    }
  }, []);

  // 按严重程度和量表重要性排序
  const sortedResults = useMemo(() => {
    return [...results].sort(
      (a: SmartScaleResult, b: SmartScaleResult) =>
        getLevelSeverityRank(b.resultLevel) - getLevelSeverityRank(a.resultLevel),
    );
  }, [results]);

  // 找出最严重的量表，用于综合建议
  const mostSevere = useMemo(() => {
    return results.reduce<SmartScaleResult | null>(
      (prev: SmartScaleResult | null, curr: SmartScaleResult) => {
        if (!prev) return curr;
        return getLevelSeverityRank(curr.resultLevel) >
          getLevelSeverityRank(prev.resultLevel)
          ? curr
          : prev;
      },
      null,
    );
  }, [results]);

  // 总时长
  const totalDuration = useMemo(() => {
    return results.reduce(
      (sum: number, r: SmartScaleResult) => sum + (r.durationMs || 0),
      0,
    );
  }, [results]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleExportImage = useCallback(async () => {
    if (!reportRef.current) return;
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `智能测评报告_${reportDate}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err: unknown) {
      logger.error('导出图片失败', err);
    }
  }, [reportDate]);

  const handleBackHome = useCallback(() => {
    navigate('/');
  }, [navigate]);

  const handleRetest = useCallback(() => {
    navigate('/smart-select');
  }, [navigate]);

  // 构造 ReportContent 需要的 record 对象
  const buildRecord = (result: SmartScaleResult): GetAssessmentResponse => {
    return {
      id: `smart-${result.scaleKey}`,
      scaleKey: result.scaleKey,
      scaleName: result.scaleName,
      userName: '自测者',
      gender: '',
      age: '',
      isAnonymous: true,
      answers: result.answers,
      totalScore: result.totalScore,
      factorScores: result.factorScores,
      resultLevel: result.resultLevel,
      resultDiagnosis: result.resultDiagnosis,
      resultSuggestion: result.resultSuggestion,
      symptomDescription: result.symptomDescription,
      reliability: null,
      durationMs: result.durationMs,
      education: '',
      maritalStatus: '',
      createdAt: now.toISOString(),
    };
  };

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

  if (error || results.length === 0) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-6 text-center shadow-sm">
          <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-amber-500" />
          <p className="text-gray-600">{error || '暂无测评结果'}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={handleBackHome}
          >
            <Home className="mr-2 h-4 w-4" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[960px] px-4 py-6 sm:py-8">
      {/* 顶部操作栏 */}
      <div
        data-print="hide"
        className="mb-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleBackHome}>
            <Home className="mr-1 h-4 w-4" />
            首页
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="mr-1 h-4 w-4" />
            打印
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage}>
            <Download className="mr-1 h-4 w-4" />
            导出图片
          </Button>
          <Button
            size="sm"
            onClick={handleRetest}
            className="bg-[#2b6cb0] text-white hover:bg-[#235a90]"
          >
            重新测评
          </Button>
        </div>
      </div>

      {/* 报告单主体 */}
      <div
        ref={reportRef}
        className="task-report-body mx-auto bg-white shadow-lg print:shadow-none"
        style={{
          width: '100%',
          maxWidth: '800px',
          minHeight: '1132px',
          padding: '32px 40px',
          fontFamily: '"SimSun", "宋体", serif',
          color: '#1a1a1a',
        }}
      >
        {/* 顶部标题区 */}
        <div
          className="report-title-area mb-6 text-center"
          style={{
            borderBottom: '2px solid #1a1a1a',
            paddingBottom: '12px',
          }}
        >
          <h1
            style={{
              fontSize: '26px',
              fontWeight: 700,
              letterSpacing: '3px',
              marginBottom: '4px',
            }}
          >
            心理测评结果报告单
          </h1>
          <p
            style={{
              fontSize: '13px',
              color: '#555',
              letterSpacing: '2px',
            }}
          >
            PSYCHOLOGICAL ASSESSMENT REPORT
          </p>
        </div>

        {/* 个人信息区块 */}
        <div className="report-person-info mb-5">
          <h2
            style={{
              fontSize: '15px',
              fontWeight: 700,
              marginBottom: '6px',
              paddingLeft: '8px',
              borderLeft: '4px solid #3182ce',
            }}
          >
            【基本信息】
          </h2>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              tableLayout: 'fixed',
            }}
          >
            <tbody>
              <tr>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    width: '18%',
                    backgroundColor: '#f5f5f5',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  测查项目
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                  colSpan={3}
                >
                  智能测评组合（共 {results.length} 项）
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    width: '18%',
                    backgroundColor: '#f5f5f5',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  测评日期
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  {testDateTime}
                </td>
              </tr>
              <tr>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    backgroundColor: '#f5f5f5',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  测试地点
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                  colSpan={2}
                >
                  在线自评
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    backgroundColor: '#f5f5f5',
                    fontWeight: 600,
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  总用时
                </td>
                <td
                  style={{
                    border: '1px solid #999',
                    padding: '6px 10px',
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                  colSpan={2}
                >
                  {formatDuration(totalDuration)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 综合概览 */}
        {mostSevere && (
          <div className="mb-5">
            <h2
              style={{
                fontSize: '15px',
                fontWeight: 700,
                marginBottom: '6px',
                paddingLeft: '8px',
                borderLeft: '4px solid #3182ce',
              }}
            >
              【综合概览】
            </h2>
            <div
              style={{
                border: '1px solid #ccc',
                borderRadius: '4px',
                padding: '10px 12px',
                backgroundColor: '#f9fafb',
                fontSize: '13px',
                lineHeight: '1.8',
              }}
            >
              <p>
                本次共完成 <strong>{results.length}</strong> 项心理测评。
                其中，
                <span
                  style={{
                    color: getLevelColor(mostSevere.resultLevel),
                    fontWeight: 600,
                  }}
                >
                  {mostSevere.scaleName}
                </span>
                测评结果为
                <span
                  style={{
                    color: getLevelColor(mostSevere.resultLevel),
                    fontWeight: 600,
                  }}
                >
                  「{mostSevere.resultLevel}」
                </span>
                ，需重点关注。
              </p>
              <p style={{ marginTop: '6px', textIndent: '2em' }}>
                以下是各量表的详细测评结果与专业分析建议。
                本报告仅供参考，不能替代专业诊断。如有疑虑，建议前往正规医疗机构进行进一步评估。
              </p>
            </div>
          </div>
        )}

        {/* 测评结果区块 */}
        <div className="mb-5 report-result-section">
          <h2
            className="report-result-title"
            style={{
              fontSize: '15px',
              fontWeight: 700,
              marginBottom: '8px',
              paddingLeft: '8px',
              borderLeft: '4px solid #3182ce',
            }}
          >
            【测评结果】
          </h2>

          <div
            className="scale-cards-container"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            {sortedResults.map((result: SmartScaleResult, index: number) => {
              const scale = scales[result.scaleKey] as ScaleConfig | undefined;
              if (!scale) return null;

              const record = buildRecord(result);
              const levelColor = getLevelColor(result.resultLevel);

              return (
                <div
                  key={result.scaleKey}
                  className="report-scale-card"
                  style={{
                    border: '1px solid #888',
                    backgroundColor: '#fff',
                  }}
                >
                  {/* 量表标题行 */}
                  <div
                    className="report-scale-header"
                    style={{
                      padding: '6px 10px',
                      backgroundColor: '#eef3f9',
                      borderBottom: '1px solid #888',
                      fontSize: '14px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span
                      style={{
                        display: 'block',
                        width: '22px',
                        height: '22px',
                        lineHeight: '22px',
                        textAlign: 'center',
                        borderRadius: '50%',
                        backgroundColor: '#3182ce',
                        color: '#fff',
                        fontSize: '12px',
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {index + 1}
                    </span>
                    <span
                      style={{
                        flex: 1,
                        minWidth: 0,
                        lineHeight: 1.4,
                        wordBreak: 'keep-all',
                      }}
                    >
                      {result.scaleName}
                    </span>
                    <span
                      style={{
                        marginLeft: 'auto',
                        padding: '2px 8px',
                        borderRadius: '3px',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#fff',
                        backgroundColor: levelColor,
                        lineHeight: '18px',
                        display: 'inline-block',
                        textAlign: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {result.resultLevel}
                    </span>
                  </div>

                  {/* 量表内容 */}
                  <div style={{ padding: '10px', fontSize: '13px' }}>
                    <ReportContent
                      scaleKey={result.scaleKey}
                      scale={scale}
                      record={record}
                      showReliability={false}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 综合建议 */}
        <div className="mb-5">
          <h2
            style={{
              fontSize: '15px',
              fontWeight: 700,
              marginBottom: '6px',
              paddingLeft: '8px',
              borderLeft: '4px solid #3182ce',
            }}
          >
            【综合建议】
          </h2>
          <div
            style={{
              border: '1px solid #ccc',
              borderRadius: '4px',
              padding: '10px 12px',
              fontSize: '13px',
              lineHeight: '1.8',
            }}
          >
            {mostSevere ? (
              <>
                <p style={{ textIndent: '2em' }}>
                  根据您的测评结果，
                  <span
                    style={{
                      color: getLevelColor(mostSevere.resultLevel),
                      fontWeight: 600,
                    }}
                  >
                    {mostSevere.scaleName}
                  </span>
                  提示的问题最为突出。建议您：
                </p>
                <ol style={{ margin: '6px 0 0 0', paddingLeft: '24px' }}>
                  <li>
                    关注自身心理状态变化，如症状持续或加重，请及时寻求专业帮助。
                  </li>
                  <li>
                    保持规律作息，适度运动，注意饮食均衡，维护身心健康。
                  </li>
                  <li>
                    多与家人朋友沟通交流，寻求社会支持，避免独自承受压力。
                  </li>
                  <li>
                    如需进一步诊断和治疗，请前往正规医院心理科或精神科就诊。
                  </li>
                </ol>
              </>
            ) : (
              <p style={{ textIndent: '2em' }}>
                请参考各量表的详细建议，保持健康的生活方式，定期关注自身心理状态。
              </p>
            )}
          </div>
        </div>

        {/* 签名区 */}
        <div
          style={{
            marginTop: '48px',
            paddingBottom: '24px',
            textAlign: 'right',
            fontSize: '14px',
            lineHeight: '2.2',
          }}
        >
          <p style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end', margin: 0 }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'flex-end',
              gap: '8px',
              borderBottom: '1px solid #333',
              paddingBottom: '4px',
              minWidth: '300px',
              height: '52px',
            }}>
              <span style={{ lineHeight: 1.2, marginBottom: '4px', whiteSpace: 'nowrap' }}>心理咨询师：</span>
              <span style={{ flex: 1, minHeight: '40px' }} />
               <div style={{ height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
                 <Image src={getDoctorSignature('乐可')} alt="签名" style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }} />
               </div>
             </span>
           </p>
           <p style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end', margin: '16px 0 0 0' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'flex-end',
              gap: '8px',
              borderBottom: '1px solid #333',
              paddingBottom: '4px',
              minWidth: '300px',
              height: '52px',
            }}>
              <span style={{ lineHeight: 1.2, marginBottom: '4px', whiteSpace: 'nowrap' }}>评定者：</span>
              <span style={{ flex: 1, minHeight: '40px' }} />
               <div style={{ height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
                 <Image src={getDoctorSignature('乐可')} alt="签名" style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }} />
               </div>
             </span>
           </p>
           <p style={{ marginTop: '12px' }}>报告日期：{reportDate}</p>
        </div>

        {/* 免责声明 */}
        <div
          style={{
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: '1px dashed #ccc',
            fontSize: '12px',
            color: '#888',
            textAlign: 'center',
            lineHeight: '1.6',
          }}
        >
          本报告由系统自动生成，仅供参考，不作为诊断依据。
          如有心理困扰，请及时寻求专业心理咨询或医疗帮助。
        </div>
      </div>

      {/* 打印样式 */}
      <style>{`
        @media print {
          body {
            background: #fff !important;
          }
          [data-print="hide"] {
            display: none !important;
          }
          .task-report-body {
            box-shadow: none !important;
            border: none !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .report-scale-card {
            page-break-inside: avoid;
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
};

export default SmartReportPage;
