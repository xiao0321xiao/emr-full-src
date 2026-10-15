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

const getFactorSeverity = (
  name: string,
  score: number,
  factors: Record<string, ScaleFactor> | undefined,
  factorCutOff: number | undefined,
  optionCount: number | 'yesno' | 'item' | undefined,
): { level: string; color: string } => {
  const factor = factors?.[name];
  const count = factor?.count ?? 1;
  const options = typeof optionCount === 'number' ? optionCount : 0;
  const maxScore = count * Math.max(options - 1, 1);

  if (factorCutOff !== undefined && factorCutOff > 0) {
    if (score < factorCutOff) return { level: '正常', color: '#28a745' };
    if (score < factorCutOff * 1.5) return { level: '轻度', color: '#f0a020' };
    if (score < factorCutOff * 2) return { level: '中度', color: '#dd6b20' };
    return { level: '重度', color: '#dc3545' };
  }

  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio <= 0.25) return { level: '正常', color: '#28a745' };
  if (ratio <= 0.5) return { level: '轻度', color: '#f0a020' };
  if (ratio <= 0.75) return { level: '中度', color: '#dd6b20' };
  return { level: '重度', color: '#dc3545' };
};

const getOverallMaxScore = (scale: ScaleConfig): number => {
  if (scale.scoreRule.maxScore !== undefined) return scale.scoreRule.maxScore;
  const optionCount = typeof scale.optionType === 'number' ? scale.optionType : 0;
  const qCount = scale.questions?.length ?? 0;
  return qCount * Math.max(optionCount - 1, 1);
};

const getScoreGradientLevels = (scale: ScaleConfig): Array<{ min: number; max: number; label: string; color: string }> => {
  const levels = scale.scoreRule.levels ?? [];
  return levels.map((l) => ({
    min: l.min ?? 0,
    max: l.max ?? 100,
    label: l.level,
    color: getLevelColor(l.level),
  }));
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

  // 总分刻度（得分梯度图）配置
  const scoreGaugeOption = useMemo<EChartsOption | null>(() => {
    const maxScore = getOverallMaxScore(scale);
    if (maxScore <= 0) return null;

    const score = record.totalScore;
    const gradientLevels = getScoreGradientLevels(scale);
    const displayMax = Math.max(maxScore, gradientLevels.length > 0 ? gradientLevels[gradientLevels.length - 1].max : 0);

    // 构造分段视觉映射
    const pieces = gradientLevels.map((l) => ({
      gte: l.min,
      lt: l.max + (l === gradientLevels[gradientLevels.length - 1] ? 1 : 0),
      color: l.color,
    }));

    return {
      backgroundColor: 'transparent',
      tooltip: {
        formatter: `总分：${score}`,
      },
      series: [
        {
          type: 'gauge',
          startAngle: 180,
          endAngle: 0,
          center: ['50%', '70%'],
          radius: '90%',
          min: 0,
          max: displayMax,
          splitNumber: gradientLevels.length || 4,
          axisLine: {
            lineStyle: {
              width: 24,
              color: gradientLevels.length > 0
                ? gradientLevels.map((l, idx) => {
                    const len = (l.max - l.min + (idx === gradientLevels.length - 1 ? 1 : 0)) / displayMax;
                    return [len, l.color];
                  })
                : [[1, '#ddd']],
            },
          },
          pointer: {
            icon: 'triangle',
            length: '65%',
            width: 12,
            offsetCenter: [0, '-10%'],
            itemStyle: {
              color: '#333',
            },
          },
          axisTick: {
            distance: -24,
            length: 6,
            lineStyle: { color: '#fff', width: 1 },
          },
          splitLine: {
            distance: -28,
            length: 12,
            lineStyle: { color: '#fff', width: 2 },
          },
          axisLabel: {
            color: '#666',
            distance: 32,
            fontSize: 11,
          },
          detail: {
            valueAnimation: true,
            formatter: `{value}分`,
            fontSize: 22,
            fontWeight: 'bold',
            color: levelColor,
            offsetCenter: [0, '20%'],
          },
          title: {
            offsetCenter: [0, '-40%'],
            fontSize: 13,
            color: '#666',
          },
          data: [
            {
              value: score,
              name: record.resultLevel,
            },
          ],
        },
      ],
    };
  }, [record.totalScore, record.resultLevel, scale, levelColor]);

  // 各条目得分分布柱状图（单因子量表用）
  const itemScoreOption = useMemo<EChartsOption | null>(() => {
    if (factorEntries.length > 0) return null;
    if (!scale.questions || scale.questions.length === 0) return null;
    if (!record.answers || record.answers.length === 0) return null;
    if (scale.questions.length > 30) return null; // 题太多不画

    const optionCount = typeof scale.optionType === 'number' ? scale.optionType : 0;
    const maxVal = Math.max(optionCount - 1, 1);

    const labels = scale.questions.map((_, idx: number) => `第${idx + 1}题`);
    const values = record.answers.map((a: number) => a);

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      grid: {
        left: '3%',
        right: '5%',
        top: '10%',
        bottom: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: labels,
        axisLabel: {
          fontSize: 10,
          rotate: scale.questions && scale.questions.length > 15 ? 45 : 0,
          color: '#666',
          interval: 0,
        },
        axisLine: { lineStyle: { color: '#999' } },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: maxVal,
        interval: 1,
        axisLabel: { fontSize: 11, color: '#666' },
        axisLine: { lineStyle: { color: '#999' } },
        splitLine: { lineStyle: { color: '#eee' } },
      },
      series: [
        {
          type: 'bar',
          data: values.map((v: number) => ({
            value: v,
            itemStyle: {
              color: v <= maxVal * 0.33 ? '#28a745' : v <= maxVal * 0.66 ? '#f0a020' : '#dc3545',
            },
          })),
          barWidth: '60%',
          itemStyle: { borderRadius: [3, 3, 0, 0] },
        },
      ],
    };
  }, [factorEntries.length, record.answers, scale.questions, scale.optionType]);

  const chartHeight = Math.max(200, factorEntries.length * 30 + 40);

  const reportStyles: React.CSSProperties = {
    fontFamily: '"SimSun", "宋体", "Microsoft YaHei", sans-serif',
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#333',
    background: '#fff',
    padding: '20mm 18mm',
    width: '210mm',
    minHeight: 'auto',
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
            margin: 8mm 10mm;
          }
          body {
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            background: #fff !important;
          }
          header,
          nav,
          .print\:hidden,
          [data-print="hide"] {
            display: none !important;
          }
          #report-content {
            box-shadow: none !important;
            margin: 0 auto !important;
            padding: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            page-break-after: auto;
            page-break-inside: auto;
            font-size: 12px !important;
            line-height: 1.45 !important;
          }
          #report-content > div,
          #report-content > table,
          #report-content > div[style*="margin"] {
            margin-top: 6px !important;
            margin-bottom: 4px !important;
          }
          #report-content table {
            font-size: 12px !important;
          }
          #report-content table th,
          #report-content table td {
            padding: 4px 3px !important;
          }
          #report-content canvas {
            max-height: 180px !important;
          }
          #report-content h1,
          #report-content h2,
          #report-content h3 {
            page-break-after: avoid;
            margin-top: 8px !important;
            margin-bottom: 4px !important;
          }
          #report-content tr,
          #report-content img,
          #report-content canvas,
          #report-content table {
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
                     width: '20%',
                     borderBottom: `1px solid ${BORDER_COLOR}`,
                     borderLeft: 'none',
                     borderRight: 'none',
                     borderTop: 'none',
                   }}
                 >
                   均分±标准差
                 </th>
                 <th
                   style={{
                     padding: '6px 4px',
                     textAlign: 'center',
                     fontWeight: 'bold',
                     width: '10%',
                     borderBottom: `1px solid ${BORDER_COLOR}`,
                     borderLeft: 'none',
                     borderRight: 'none',
                     borderTop: 'none',
                   }}
                 >
                   程度
                 </th>
              </tr>
            </thead>
            <tbody>
               {factorEntries.map(([name, factor]: [string, ScaleFactor], idx: number) => {
                 const rawScore = record.factorScores[name] ?? 0;
                 const count = factor.count || 1;
                 const avgScore = rawScore / count;
                 const sd = extractNormSd(factor);
                 const sev = getFactorSeverity(name, rawScore, scale.factors, scale.scoreRule.factorCutOff, scale.optionType);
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
                     <td
                       style={{
                         padding: '5px 4px',
                         textAlign: 'center',
                         border: 'none',
                         color: sev.color,
                         fontWeight: 'bold',
                         fontSize: '12px',
                       }}
                     >
                       {sev.level}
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

      {/* 6.5 得分梯度图（所有量表都有） */}
      {scoreGaugeOption && (
        <>
          <div style={sectionTitleStyle}>得分梯度</div>
          <div style={{ margin: '4px 0 12px', textAlign: 'center' }}>
            <ReactECharts
              option={scoreGaugeOption}
              style={{ height: 220, width: '100%' }}
              opts={{ renderer: 'canvas' }}
            />
            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
              临床分界值参考：
              {getScoreGradientLevels(scale).slice(0, 4).map((l, i, arr) => (
                <span key={l.label}>
                  <span style={{ color: l.color, fontWeight: 'bold' }}>●</span> {l.label}（{l.min}-{l.max}分）
                  {i < arr.length - 1 && arr.length <= 4 ? '　' : ''}
                </span>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 6.6 各条目得分分布（单因子量表） */}
      {itemScoreOption && (
        <>
          <div style={sectionTitleStyle}>条目得分分布</div>
          <div style={{ margin: '4px 0 12px' }}>
            <ReactECharts
              option={itemScoreOption}
              style={{ height: 240, width: '100%' }}
              opts={{ renderer: 'canvas' }}
            />
          </div>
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
