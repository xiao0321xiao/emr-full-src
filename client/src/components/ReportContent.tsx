import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import type { CallbackDataParams } from 'echarts/types/dist/shared';
import type { GetAssessmentResponse } from '@shared/api.interface';
import type { ScaleConfig, ScaleFactor } from '@client/src/data/scales';

export interface ReportContentProps {
  scaleKey: string;
  scale: ScaleConfig;
  record: GetAssessmentResponse;
  showReliability?: boolean;
}

const getLevelColor = (level: string): string => {
  const l = level;
  if (l.includes('阴性') || l.includes('无') || l.includes('正常') || l.includes('良好')) {
    return '#28a745';
  }
  if (l.includes('轻度') || l.includes('中等') || l.includes('中度') || l.includes('可能')) {
    return '#f0a020';
  }
  if (l.includes('重度') || l.includes('严重') || l.includes('阳性') || l.includes('高') || l.includes('极重')) {
    return '#dc3545';
  }
  return '#2b4b80';
};

const getReliabilityText = (level: string): string => {
  switch (level) {
    case 'high':
      return '可靠';
    case 'medium':
      return '基本可靠';
    case 'low':
      return '不可靠';
    default:
      return '未知';
  }
};

const getReliabilityColor = (level: string): string => {
  switch (level) {
    case 'high':
      return '#28a745';
    case 'medium':
      return '#f0a020';
    case 'low':
      return '#dc3545';
    default:
      return '#666';
  }
};

const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDuration = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}小时${m}分${s}秒`;
  }
  if (m > 0) {
    return `${m}分${s}秒`;
  }
  return `${s}秒`;
};

const PRIMARY_COLOR = '#2b4b80';
const BORDER_COLOR = '#000';
const TABLE_HEAD_BG = '#f5f5f5';
const DIAGNOSIS_BG = '#e6f0fa';

const computeStandardScore = (raw: number, toStandard?: string): number | null => {
  if (!toStandard) return null;
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return ${toStandard}`)();
    if (typeof fn === 'function') {
      const result = fn(raw);
      return typeof result === 'number' && !Number.isNaN(result) ? result : null;
    }
  } catch {
    // ignore
  }
  return null;
};

const extractNormSd = (factor: ScaleFactor): string => {
  // 优先用 normText 中的 ± 后面部分（如 "1.37±0.48" → "0.48"）
  if (factor.normText && factor.normText.includes('±')) {
    const parts = factor.normText.split('±');
    if (parts.length === 2 && parts[1]) {
      return parts[1];
    }
  }
  return '-';
};

const ReportContent: React.FC<ReportContentProps> = ({ scale, record, showReliability }) => {
  const levelColor = getLevelColor(record.resultLevel);

  // 标准分计算
  const standardScore = computeStandardScore(record.totalScore, scale.scoreRule.toStandard);

  // 维度列表（按 scale.factors 顺序）
  const factorEntries = scale.factors ? Object.entries(scale.factors) : [];

  // 维度得分柱状图配置（仅通用报告）
  const chartOption = useMemo<EChartsOption | null>(() => {
    if (factorEntries.length === 0) return null;
    if (scale.specialReport === 'scl90') return null;

    const factorCutOff = scale.scoreRule.factorCutOff;
    const optionCount = typeof scale.optionType === 'number' ? scale.optionType : 0;

    // 计算每个因子的严重程度颜色
    const getSeverityColor = (name: string, score: number): string => {
      const factor = scale.factors?.[name];
      const count = factor?.count ?? 1;

      if (factorCutOff !== undefined && factorCutOff > 0) {
        // 按 cutoff 分档（以 cutoff 为中度阈值，重度为 cutoff * 1.5）
        if (score < factorCutOff) return '#38a169'; // 轻度及以下-绿
        if (score < factorCutOff * 1.5) return '#dd6b20'; // 中度-黄
        return '#c53030'; // 重度-红
      }

      // 按百分比简单分档：因子满分 = 题目数 * (选项数 - 1)
      const maxScore = count * Math.max(optionCount - 1, 1);
      const ratio = maxScore > 0 ? score / maxScore : 0;
      if (ratio <= 0.33) return '#38a169'; // 轻度及以下-绿
      if (ratio <= 0.66) return '#dd6b20'; // 中度-黄
      return '#c53030'; // 重度-红
    };

    const categories = factorEntries.map(([name]: [string, ScaleFactor]) => name);
    const data = factorEntries.map(([name]: [string, ScaleFactor]) => {
      const score = record.factorScores[name] ?? 0;
      return score;
    });

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      grid: {
        left: '3%',
        right: '10%',
        top: '3%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        axisLabel: { fontSize: 11 },
        axisLine: { lineStyle: { color: '#999' } },
        splitLine: { lineStyle: { color: '#eee' } },
      },
      yAxis: {
        type: 'category',
        data: categories,
        axisLabel: { fontSize: 12, color: '#333' },
        axisLine: { lineStyle: { color: '#999' } },
      },
      series: [
        {
          type: 'bar',
          data,
          barWidth: '60%',
          itemStyle: {
            borderRadius: [0, 4, 4, 0],
            color: (params: CallbackDataParams) => {
              const idx = params.dataIndex as number;
              const name = categories[idx];
              const score = data[idx];
              return getSeverityColor(name, score);
            },
          },
          label: {
            show: true,
            position: 'right',
            fontSize: 12,
            formatter: (params: CallbackDataParams) => {
              const val = params.value as number;
              return Number.isInteger(val) ? String(val) : val.toFixed(1);
            },
          },
        },
      ],
    };
  }, [factorEntries, record.factorScores, scale.factors, scale.optionType, scale.scoreRule.factorCutOff, scale.specialReport]);

  const chartHeight = Math.max(200, factorEntries.length * 30 + 40);

  const reportStyles: React.CSSProperties = {
    fontFamily: '"SimSun", "宋体", "Microsoft YaHei", sans-serif',
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#333',
    background: '#fff',
    padding: '20mm 18mm',
    width: '210mm',
    minHeight: '297mm',
    margin: '0 auto',
    boxSizing: 'border-box',
    position: 'relative',
  };

  const reportIdStyle: React.CSSProperties = {
    textAlign: 'right',
    fontSize: '12px',
    marginBottom: '6px',
    color: '#333',
  };

  const mainTitleStyle: React.CSSProperties = {
    fontSize: '24px',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '8px',
    color: '#000',
    letterSpacing: '4px',
  };

  const subTitleStyle: React.CSSProperties = {
    fontSize: '16px',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '16px',
    color: '#333',
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '15px',
    fontWeight: 'bold',
    margin: '16px 0 8px',
    color: '#000',
  };

  const infoRowStyle: React.CSSProperties = {
    fontSize: '13px',
    lineHeight: '2',
    marginBottom: '8px',
    color: '#333',
  };

  const infoSpanStyle: React.CSSProperties = {
    marginRight: '20px',
  };

  return (
    <div id="report-content" style={reportStyles}>
      {/* 打印样式 */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body {
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          #report-content {
            box-shadow: none !important;
            margin: 0 !important;
            page-break-after: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>

      {/* 1. 右上角编号 */}
      <div style={reportIdStyle}>编号：{record.id.slice(-12).toUpperCase()}</div>

      {/* 2. 主标题 */}
      <div style={mainTitleStyle}>心理测评报告单</div>

      {/* 3. 量表名称 */}
      <div style={subTitleStyle}>{scale.name}</div>

      {/* 4. 信息行 */}
      <div style={infoRowStyle}>
        <span style={infoSpanStyle}>
          姓名：{record.isAnonymous ? '匿名' : record.userName}
        </span>
        <span style={infoSpanStyle}>性别：{record.gender || '-'}</span>
        <span style={infoSpanStyle}>年龄：{record.age ? `${record.age}岁` : '-'}</span>
        <span style={infoSpanStyle}>文化程度：{record.education || '-'}</span>
        <span style={infoSpanStyle}>婚姻状况：{record.maritalStatus || '-'}</span>
        <span>测验耗时：{formatDuration(record.durationMs)}</span>
      </div>

      {/* 作答可靠性评估 */}
      {showReliability === true && record.reliability && (
        <>
          <div style={sectionTitleStyle}>作答可靠性评估</div>
          <div
            style={{
              border: '1px solid #ddd',
              padding: '10px 15px',
              marginBottom: '4px',
              fontSize: '13px',
              lineHeight: '1.8',
            }}
          >
            <div style={{ fontWeight: 'bold', marginBottom: '4px', color: getReliabilityColor(record.reliability.level) }}>
              整体可靠性：{getReliabilityText(record.reliability.level)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#555' }}>答题速度</span>
              <span>平均每题{(record.reliability.avgTimePerQuestion / 1000).toFixed(1)}秒</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#555' }}>作答模式</span>
              <span>一致性{(record.reliability.patternConsistency * 100).toFixed(0)}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#555' }}>规律性检测</span>
              <span>{record.reliability.straightLineDetected ? '存在规律模式' : '未发现明显规律'}</span>
            </div>
            <div style={{ marginTop: '4px', color: '#666', fontSize: '12px' }}>
              {record.reliability.details}
            </div>
          </div>
        </>
      )}

      {/* 5. 测验结果 四列表格 */}
      <div style={sectionTitleStyle}>测验结果</div>
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '13px',
          marginBottom: '4px',
        }}
      >
        <thead>
          <tr>
            <th
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                backgroundColor: TABLE_HEAD_BG,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
                width: '25%',
              }}
            >
              项目
            </th>
            <th
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                backgroundColor: TABLE_HEAD_BG,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
                width: '20%',
              }}
            >
              总粗分
            </th>
            <th
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                backgroundColor: TABLE_HEAD_BG,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
                width: '20%',
              }}
            >
              标准分
            </th>
            <th
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                backgroundColor: TABLE_HEAD_BG,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
                width: '35%',
              }}
            >
              严重程度
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
              }}
            >
              测评结果
            </td>
            <td
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
              }}
            >
              {record.totalScore}
            </td>
            <td
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
              }}
            >
              {standardScore !== null ? standardScore : '-'}
            </td>
            <td
              style={{
                border: `1px solid ${BORDER_COLOR}`,
                padding: '6px 4px',
                textAlign: 'center',
                fontWeight: 'bold',
                color: levelColor,
              }}
            >
              {record.resultLevel}
            </td>
          </tr>
        </tbody>
      </table>

      {/* 6. 临床诊断提示 */}
      <div style={sectionTitleStyle}>临床诊断提示</div>
      <div
        style={{
          borderLeft: `5px solid ${PRIMARY_COLOR}`,
          backgroundColor: DIAGNOSIS_BG,
          padding: '10px 15px',
          margin: '4px 0 8px',
          fontSize: '14px',
          lineHeight: '1.7',
          color: '#333',
        }}
      >
        <p style={{ margin: 0, textIndent: '2em' }}>{record.resultDiagnosis}</p>
      </div>

      {/* 7. 维度分析 四列表格 */}
      {factorEntries.length > 0 && (
        <>
          <div style={sectionTitleStyle}>维度分析</div>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              marginBottom: '8px',
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: `1px solid ${BORDER_COLOR}`,
                }}
              >
                <th
                  style={{
                    padding: '6px 4px',
                    textAlign: 'left',
                    fontWeight: 'bold',
                    width: '10%',
                    borderBottom: `1px solid ${BORDER_COLOR}`,
                    borderLeft: 'none',
                    borderRight: 'none',
                    borderTop: 'none',
                  }}
                >
                  序号
                </th>
                <th
                  style={{
                    padding: '6px 4px',
                    textAlign: 'left',
                    fontWeight: 'bold',
                    width: '40%',
                    borderBottom: `1px solid ${BORDER_COLOR}`,
                    borderLeft: 'none',
                    borderRight: 'none',
                    borderTop: 'none',
                  }}
                >
                  项目
                </th>
                <th
                  style={{
                    padding: '6px 4px',
                    textAlign: 'right',
                    fontWeight: 'bold',
                    width: '20%',
                    borderBottom: `1px solid ${BORDER_COLOR}`,
                    borderLeft: 'none',
                    borderRight: 'none',
                    borderTop: 'none',
                  }}
                >
                  原始分
                </th>
                <th
                  style={{
                    padding: '6px 4px',
                    textAlign: 'right',
                    fontWeight: 'bold',
                    width: '30%',
                    borderBottom: `1px solid ${BORDER_COLOR}`,
                    borderLeft: 'none',
                    borderRight: 'none',
                    borderTop: 'none',
                  }}
                >
                  均分±标准差
                </th>
              </tr>
            </thead>
            <tbody>
              {factorEntries.map(([name, factor]: [string, ScaleFactor], idx: number) => {
                const rawScore = record.factorScores[name] ?? 0;
                const count = factor.count || 1;
                const avgScore = rawScore / count;
                const sd = extractNormSd(factor);
                return (
                  <tr key={name}>
                    <td
                      style={{
                        padding: '5px 4px',
                        textAlign: 'left',
                        border: 'none',
                      }}
                    >
                      {idx + 1}
                    </td>
                    <td
                      style={{
                        padding: '5px 4px',
                        textAlign: 'left',
                        border: 'none',
                      }}
                    >
                      {name}
                    </td>
                    <td
                      style={{
                        padding: '5px 4px',
                        textAlign: 'right',
                        border: 'none',
                      }}
                    >
                      {Number.isInteger(rawScore) ? rawScore : rawScore.toFixed(1)}
                    </td>
                    <td
                      style={{
                        padding: '5px 4px',
                        textAlign: 'right',
                        border: 'none',
                      }}
                    >
                      {avgScore.toFixed(2)}±{sd}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* 维度分析柱状图 */}
          {chartOption && (
            <div style={{ margin: '8px 0 12px' }}>
              <ReactECharts
                option={chartOption}
                style={{ height: chartHeight, width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
          )}
        </>
      )}

      {/* 8. 症状描述段落 */}
      {record.symptomDescription && (
        <div
          style={{
            fontSize: '14px',
            lineHeight: '1.8',
            textIndent: '2em',
            margin: '8px 0',
            textAlign: 'justify',
            color: '#333',
          }}
        >
          <p style={{ margin: 0 }}>{record.symptomDescription}</p>
        </div>
      )}

      {/* 9. 专业建议（纯文本，无背景色） */}
      <div style={sectionTitleStyle}>专业建议</div>
      <div
        style={{
          fontSize: '14px',
          lineHeight: '1.8',
          textIndent: '2em',
          marginBottom: '20px',
          textAlign: 'justify',
          color: '#333',
        }}
      >
        <p style={{ margin: 0 }}>{record.resultSuggestion}</p>
      </div>

      {/* 10. 页脚 */}
      <div
        style={{
          borderTop: `1px solid ${BORDER_COLOR}`,
          marginTop: '20px',
          paddingTop: '10px',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '13px',
          lineHeight: '1.8',
          color: '#333',
        }}
      >
        <div style={{ width: '33%', textAlign: 'left' }}>心理咨询师：乐可</div>
        <div style={{ width: '34%', textAlign: 'center' }}>评定者：乐可</div>
        <div style={{ width: '33%', textAlign: 'right' }}>报告日期：{formatDate(record.createdAt)}</div>
      </div>

      {/* 底部注释 */}
      <div
        style={{
          fontSize: '11px',
          textAlign: 'center',
          marginTop: '12px',
          color: '#666',
          lineHeight: '1.4',
        }}
      >
        注：本报告仅为自评筛查参考，不构成最终临床诊断，异常请立即前往正规精神科/心理科就诊
      </div>
    </div>
  );
};

export default ReportContent;
