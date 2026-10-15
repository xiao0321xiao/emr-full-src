import React from 'react';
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
  const hour = String(d.getHours()).padStart(2, '0');
  const minute = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

const formatDuration = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
};

const PRIMARY_COLOR = '#2b4b80';
const BORDER_COLOR = '#000';
const TABLE_HEAD_BG = '#f5f5f5';
const DIAGNOSIS_BG = '#f0f5fa';

const getNumberId = (id: string): string => {
  // 取 ID 末尾 8 位作为报告编号，格式：No.XXXXXXXX
  const short = id.slice(-8).toUpperCase();
  return `No.${short}`;
};

const ReportContent: React.FC<ReportContentProps> = ({ scale, record, showReliability }) => {
  const levelColor = getLevelColor(record.resultLevel);
  const isScl90 = scale.specialReport === 'scl90';

  // SCL-90 专用计算
  const scl90Stats = (() => {
    if (!isScl90) return null;
    const answers = record.answers;
    let positiveItems = 0;
    let positiveSymptomSum = 0;
    for (const score of answers) {
      if (score >= 1) {
        positiveItems += 1;
        positiveSymptomSum += score;
      }
    }
    const totalAvg = answers.length > 0 ? record.totalScore / answers.length : 0;
    const positiveAvg = positiveItems > 0 ? positiveSymptomSum / positiveItems : 0;
    return {
      positiveItems,
      negativeItems: answers.length - positiveItems,
      totalAvg: totalAvg.toFixed(2),
      positiveAvg: positiveAvg.toFixed(2),
    };
  })();

  const reportStyles: React.CSSProperties = {
    fontFamily: '"SimSun", "宋体", "Microsoft YaHei", sans-serif',
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#333',
    background: '#fff',
    padding: '20mm 15mm',
    width: '210mm',
    minHeight: '297mm',
    margin: '0 auto',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    position: 'relative',
    boxSizing: 'border-box',
  };

  const reportHeaderStyle: React.CSSProperties = {
    textAlign: 'center',
    marginBottom: '10px',
  };

  const reportTitleStyle: React.CSSProperties = {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '5px',
    textAlign: 'center',
    color: '#333',
  };

  const reportSubtitleStyle: React.CSSProperties = {
    fontWeight: 'bold',
    fontSize: '14px',
    margin: '15px 0 8px',
    color: '#333',
  };

  const reportIdStyle: React.CSSProperties = {
    textAlign: 'right',
    fontSize: '12px',
    marginBottom: '5px',
    color: '#666',
  };

  const scaleSubtitleStyle: React.CSSProperties = {
    fontSize: '16px',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '10px',
    color: PRIMARY_COLOR,
  };

  const thCommon: React.CSSProperties = {
    fontWeight: 'bold',
    backgroundColor: TABLE_HEAD_BG,
    border: `1px solid ${BORDER_COLOR}`,
    padding: '5px 3px',
    textAlign: 'center',
    fontSize: '12px',
    lineHeight: '1.4',
    color: '#333',
  };

  const tdCommon: React.CSSProperties = {
    border: `1px solid ${BORDER_COLOR}`,
    padding: '5px 3px',
    textAlign: 'center',
    fontSize: '12px',
    lineHeight: '1.4',
    color: '#333',
  };

  return (
    <div id="report-content" style={reportStyles}>
      {/* ===== 报告编号 ===== */}
      <div style={reportIdStyle}>编号：{getNumberId(record.id)}</div>

      {/* ===== 标题区 ===== */}
      {isScl90 ? (
        <div style={reportHeaderStyle}>
          <div style={reportTitleStyle}>{scale.name}</div>
        </div>
      ) : (
        <div style={reportHeaderStyle}>
          <div style={reportTitleStyle}>心理测评报告单</div>
          <div style={scaleSubtitleStyle}>{scale.name}</div>
        </div>
      )}

      {/* ===== 基本信息 ===== */}
      {isScl90 ? (
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            marginBottom: '15px',
            fontSize: '12px',
          }}
        >
          <tbody>
            <tr>
              <td style={{ border: '1px solid #000', padding: '5px 3px', textAlign: 'left' }}>
                姓名：{record.isAnonymous ? '匿名' : record.userName}
              </td>
              <td style={{ border: '1px solid #000', padding: '5px 3px', textAlign: 'left' }}>
                性别：{record.gender || '-'}
              </td>
              <td style={{ border: '1px solid #000', padding: '5px 3px', textAlign: 'left' }}>
                年龄：{record.age ? `${record.age}岁` : '-'}
              </td>
              <td style={{ border: '1px solid #000', padding: '5px 3px', textAlign: 'left' }}>
                测验耗时：{formatDuration(record.durationMs)}
              </td>
            </tr>
            <tr>
              <td style={{ border: '1px solid #000', padding: '5px 3px', textAlign: 'left' }}>
                量表名称：{scale.name}
              </td>
              <td style={{ border: '1px solid #000', padding: '5px 3px', textAlign: 'left' }} colSpan={3}>
                测评时间：{formatDate(record.createdAt)}
              </td>
            </tr>
          </tbody>
        </table>
      ) : (
        <div
          style={{
            textAlign: 'left',
            fontSize: '13px',
            marginBottom: '15px',
            lineHeight: '2',
            color: '#333',
          }}
        >
          <span style={{ margin: '0 8px 0 0' }}>
            姓名：{record.isAnonymous ? '匿名' : record.userName}
          </span>
          <span style={{ margin: '0 8px' }}>性别：{record.gender || '-'}</span>
          <span style={{ margin: '0 8px' }}>年龄：{record.age ? `${record.age}岁` : '-'}</span>
          <span style={{ margin: '0 8px' }}>量表名称：{scale.name}</span>
          <span style={{ margin: '0 8px' }}>测验耗时：{formatDuration(record.durationMs)}</span>
          <span style={{ margin: '0 0 0 8px' }}>测评时间：{formatDate(record.createdAt)}</span>
        </div>
      )}

      {/* ===== 作答可靠性评估 ===== */}
      {showReliability === true && record.reliability && (
        <>
          <div style={reportSubtitleStyle}>作答可靠性评估</div>
          <div
            style={{
              border: '1px solid #e0e0e0',
              borderRadius: '6px',
              padding: '12px 15px',
              marginBottom: '10px',
              fontSize: '13px',
              lineHeight: '1.7',
              color: '#333',
            }}
          >
            <div
              style={{
                fontSize: '15px',
                fontWeight: 'bold',
                marginBottom: '8px',
                paddingBottom: '6px',
                borderBottom: '1px dashed #ddd',
                color: getReliabilityColor(record.reliability.level),
              }}
            >
              整体可靠性：{getReliabilityText(record.reliability.level)}
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '3px 0',
              }}
            >
              <span style={{ color: '#555' }}>答题速度</span>
              <span style={{ fontWeight: 500 }}>
                平均每题{(record.reliability.avgTimePerQuestion / 1000).toFixed(1)}秒
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '3px 0',
              }}
            >
              <span style={{ color: '#555' }}>作答模式</span>
              <span style={{ fontWeight: 500 }}>
                一致性{(record.reliability.patternConsistency * 100).toFixed(0)}%
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '3px 0',
              }}
            >
              <span style={{ color: '#555' }}>规律性检测</span>
              <span style={{ fontWeight: 500 }}>
                {record.reliability.straightLineDetected ? '存在规律模式' : '未发现明显规律'}
              </span>
            </div>
            <div style={{ marginTop: '6px', color: '#666', fontSize: '12px' }}>
              {record.reliability.details}
            </div>
          </div>
        </>
      )}

      {/* ===== SCL-90 专用：测验结果 + 测验分析 ===== */}
      {isScl90 ? (
        <>
          <div style={reportSubtitleStyle}>测验结果</div>
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '12px',
                marginBottom: '15px',
              }}
            >
              <thead>
                <tr>
                  <th style={{ ...thCommon, textAlign: 'left' }}>项目</th>
                  <th style={thCommon}>原始分</th>
                  <th style={thCommon}>均分</th>
                  <th style={thCommon}>症状程度</th>
                  <th style={thCommon}>常模</th>
                </tr>
              </thead>
              <tbody>
                {/* 总分行 */}
                <tr>
                  <td style={{ ...tdCommon, textAlign: 'left', fontWeight: 'bold' }}>总分</td>
                  <td style={{ ...tdCommon, fontWeight: 'bold' }}>{record.totalScore}</td>
                  <td style={{ ...tdCommon, fontWeight: 'bold' }}>{scl90Stats?.totalAvg ?? '-'}</td>
                  <td
                    style={{
                      ...tdCommon,
                      fontWeight: 'bold',
                      color: levelColor,
                    }}
                  >
                    {record.resultLevel}
                  </td>
                  <td style={tdCommon}>＜160分</td>
                </tr>
                {/* 阳性项目数行 */}
                <tr>
                  <td style={{ ...tdCommon, textAlign: 'left' }}>阳性项目数</td>
                  <td style={tdCommon}>{scl90Stats?.positiveItems ?? 0}</td>
                  <td style={tdCommon}>-</td>
                  <td
                    style={{
                      ...tdCommon,
                      color:
                        (scl90Stats?.positiveItems ?? 0) >= 43 ? '#dc3545' : '#28a745',
                      fontWeight: 'bold',
                    }}
                  >
                    {(scl90Stats?.positiveItems ?? 0) >= 43 ? '偏高' : '正常'}
                  </td>
                  <td style={tdCommon}>＜43项</td>
                </tr>
                {/* 阴性项目数行 */}
                <tr>
                  <td style={{ ...tdCommon, textAlign: 'left' }}>阴性项目数</td>
                  <td style={tdCommon}>{scl90Stats?.negativeItems ?? 0}</td>
                  <td style={tdCommon}>-</td>
                  <td style={tdCommon}>-</td>
                  <td style={tdCommon}>-</td>
                </tr>
                {/* 各因子行 */}
                {scl90Stats &&
                  scale.factors &&
                  Object.entries(scale.factors).map(
                    ([name, factor]: [string, ScaleFactor]) => {
                      const rawScore = record.factorScores[name] ?? 0;
                      const count = factor.count || 1;
                      const avgScore = rawScore / count;
                      const isPositive = avgScore >= 2;
                      // 计算症状程度：基于均分匹配量表选项
                      const optionIndex = Math.min(
                        Math.max(Math.floor(avgScore), 0),
                        scale.options.length - 1
                      );
                      const symptomLevel = scale.options[optionIndex] || '-';
                      return (
                        <tr key={name}>
                          <td
                            style={{ ...tdCommon, textAlign: 'left', fontWeight: '500' }}
                          >
                            {name}
                          </td>
                          <td style={{ ...tdCommon, fontWeight: 'bold' }}>
                            {rawScore.toFixed(1)}
                          </td>
                          <td style={{ ...tdCommon, fontWeight: 'bold' }}>
                            {avgScore.toFixed(2)}
                          </td>
                          <td
                            style={{
                              ...tdCommon,
                              fontWeight: 'bold',
                              color: isPositive ? '#dc3545' : '#333',
                            }}
                          >
                            {isPositive ? symptomLevel : '正常'}
                          </td>
                          <td style={tdCommon}>
                            {factor.normText || (factor.norm ?? 0).toFixed(2)}
                          </td>
                        </tr>
                      );
                    }
                  )}
              </tbody>
            </table>
          </div>

          <div style={reportSubtitleStyle}>测验分析</div>
          <div
            style={{
              fontSize: '13px',
              lineHeight: '1.7',
              textIndent: '2em',
              marginBottom: '8px',
              textAlign: 'justify',
              color: '#333',
            }}
          >
            <p style={{ margin: 0 }}>
              本次SCL-90测评总分为{record.totalScore}分，阳性项目数为
              {scl90Stats?.positiveItems ?? 0}项，{record.resultDiagnosis}。
            </p>
          </div>
          {/* 阳性因子简述 */}
          {scl90Stats && scale.factors && (() => {
            const abnormalFactors: string[] = [];
            Object.entries(scale.factors).forEach(
              ([name, factor]: [string, ScaleFactor]) => {
                const rawScore = record.factorScores[name] ?? 0;
                const count = factor.count || 1;
                const avgScore = rawScore / count;
                if (avgScore >= 2) {
                  abnormalFactors.push(name);
                }
              }
            );
            if (abnormalFactors.length > 0) {
              return (
                <p
                  style={{
                    fontSize: '13px',
                    lineHeight: '1.7',
                    textIndent: '2em',
                    marginBottom: '8px',
                    textAlign: 'justify',
                    color: '#333',
                  }}
                >
                  本次测评中，{abnormalFactors.join('、')}
                  维度得分偏高，提示该方面存在明确的心理困扰，建议尽快前往专业机构进行进一步评估与干预。
                </p>
              );
            }
            return (
              <p
                style={{
                  fontSize: '13px',
                  lineHeight: '1.7',
                  textIndent: '2em',
                  marginBottom: '8px',
                  textAlign: 'justify',
                  color: '#333',
                }}
              >
                本次测评各维度得分均在正常范围内，心理状态整体良好。
              </p>
            );
          })()}
        </>
      ) : (
        <>
          {/* ===== 通用量表：测验结果 ===== */}
          <div style={reportSubtitleStyle}>测验结果</div>
          {scale.factors && Object.keys(scale.factors).length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '12px',
                  marginBottom: '15px',
                }}
              >
                <thead>
                  <tr>
                    <th style={{ ...thCommon, textAlign: 'left' }}>测评维度</th>
                    <th style={thCommon}>原始分</th>
                    {Object.values(scale.factors).some((f: ScaleFactor) => f.count) && (
                      <th style={thCommon}>均分</th>
                    )}
                    {Object.values(scale.factors).some((f: ScaleFactor) => f.normText) && (
                      <th style={thCommon}>常模</th>
                    )}
                    <th style={thCommon}>结果评定</th>
                  </tr>
                </thead>
                <tbody>
                  {/* 总分行 */}
                  <tr>
                    <td style={{ ...tdCommon, textAlign: 'left', fontWeight: 'bold' }}>总分</td>
                    <td style={{ ...tdCommon, fontWeight: 'bold' }}>{record.totalScore}</td>
                    {Object.values(scale.factors!).some((f: ScaleFactor) => f.count) && (
                      <td style={{ ...tdCommon, fontWeight: 'bold' }}>
                        {(record.totalScore / scale.total).toFixed(2)}
                      </td>
                    )}
                    {Object.values(scale.factors!).some((f: ScaleFactor) => f.normText) && (
                      <td style={tdCommon}>
                        {scale.scoreRule.cutOff ? `＜${scale.scoreRule.cutOff}分` : '-'}
                      </td>
                    )}
                    <td
                      style={{
                        ...tdCommon,
                        fontWeight: 'bold',
                        color: levelColor,
                      }}
                    >
                      {record.resultLevel}
                    </td>
                  </tr>
                  {/* 各因子行 */}
                  {Object.entries(scale.factors).map(
                    ([name, factor]: [string, ScaleFactor]) => {
                      const rawScore = record.factorScores[name] ?? 0;
                      const avgScore = factor.count ? rawScore / factor.count : null;
                      const hasAvgColumn = Object.values(scale.factors!).some(
                        (f: ScaleFactor) => f.count
                      );
                      const hasNormColumn = Object.values(scale.factors!).some(
                        (f: ScaleFactor) => f.normText
                      );
                      let interpretation = '正常范围';
                      let color = '#28a745';
                      if (factor.norm !== undefined) {
                        const val: number = avgScore ?? rawScore;
                        if (val > factor.norm * 1.5) {
                          interpretation = '显著高于常模';
                          color = '#dc3545';
                        } else if (val > factor.norm) {
                          interpretation = '高于常模';
                          color = '#f0a020';
                        } else if (val < factor.norm * 0.7) {
                          interpretation = '低于常模';
                          color = '#f0a020';
                        } else {
                          interpretation = '正常范围';
                          color = '#28a745';
                        }
                      }
                      return (
                        <tr key={name}>
                          <td
                            style={{ ...tdCommon, textAlign: 'left', fontWeight: 500 }}
                          >
                            {name}
                          </td>
                          <td style={{ ...tdCommon, fontWeight: 'bold' }}>{rawScore}</td>
                          {hasAvgColumn && (
                            <td style={tdCommon}>
                              {avgScore !== null ? avgScore.toFixed(2) : '-'}
                            </td>
                          )}
                          {hasNormColumn && (
                            <td style={{ ...tdCommon, color: '#555' }}>
                              {factor.normText || '-'}
                            </td>
                          )}
                          <td
                            style={{
                              ...tdCommon,
                              fontWeight: 'bold',
                              color,
                            }}
                          >
                            {factor.norm !== undefined ? interpretation : factor.desc || '-'}
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div
              style={{
                fontSize: '14px',
                lineHeight: '1.8',
                marginBottom: '15px',
                color: '#333',
              }}
            >
              <p style={{ margin: '0 0 8px' }}>
                <strong>总分：</strong>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: levelColor }}>
                  {record.totalScore}
                </span>
                <span style={{ marginLeft: '4px' }}>分</span>
              </p>
              <p style={{ margin: '0 0 8px' }}>
                <strong>结果评定：</strong>
                <span style={{ color: levelColor, fontWeight: 'bold' }}>
                  {record.resultLevel}
                </span>
              </p>
            </div>
          )}

          {/* ===== 临床诊断提示 ===== */}
          <div style={reportSubtitleStyle}>临床诊断提示</div>
          <div
            style={{
              borderLeft: `4px solid ${PRIMARY_COLOR}`,
              backgroundColor: DIAGNOSIS_BG,
              padding: '12px 15px',
              margin: '10px 0',
              borderRadius: '0 4px 4px 0',
              fontSize: '15px',
              lineHeight: '1.6',
              color: '#333',
            }}
          >
            <p style={{ margin: 0, textIndent: '2em' }}>{record.resultDiagnosis}</p>
          </div>

          {/* ===== 维度分析 ===== */}
          {scale.factors && Object.keys(scale.factors).length > 0 && (
            <>
              <div style={reportSubtitleStyle}>维度分析</div>
              <div
                style={{
                  fontSize: '13px',
                  lineHeight: '1.7',
                  textIndent: '2em',
                  marginBottom: '8px',
                  textAlign: 'justify',
                  color: '#333',
                }}
              >
                {Object.entries(scale.factors).map(
                  ([name, factor]: [string, ScaleFactor]) => {
                    const rawScore = record.factorScores[name] ?? 0;
                    const avgScore = factor.count ? rawScore / factor.count : null;
                    let interpretation = '正常范围';
                    if (factor.norm !== undefined) {
                      const val: number = avgScore ?? rawScore;
                      if (val > factor.norm * 1.5) {
                        interpretation = '显著高于常模';
                      } else if (val > factor.norm) {
                        interpretation = '高于常模';
                      } else if (val < factor.norm * 0.7) {
                        interpretation = '低于常模';
                      } else {
                        interpretation = '正常范围';
                      }
                    }
                    return (
                      <p key={name} style={{ margin: '0 0 6px' }}>
                        <strong>{name}：</strong>
                        {avgScore !== null
                          ? `均分${avgScore.toFixed(2)}，评定为${interpretation}。`
                          : `${rawScore}分，评定为${interpretation}。`}
                        {factor.desc || ''}
                      </p>
                    );
                  }
                )}
              </div>
            </>
          )}
        </>
      )}

      {/* ===== 专业建议 ===== */}
      <div style={reportSubtitleStyle}>专业建议</div>
      <div
        style={{
          borderLeft: `4px solid ${PRIMARY_COLOR}`,
          backgroundColor: DIAGNOSIS_BG,
          padding: '12px 15px',
          margin: '10px 0',
          borderRadius: '0 4px 4px 0',
          fontSize: '15px',
          lineHeight: '1.6',
          color: '#333',
        }}
      >
        <p style={{ margin: 0, textIndent: '2em' }}>{record.resultSuggestion}</p>
      </div>

      {/* ===== 页脚签名区 ===== */}
      <div
        style={{
          marginTop: '30px',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '12px',
          flexWrap: 'wrap',
          gap: '8px',
          borderTop: `1px solid ${BORDER_COLOR}`,
          paddingTop: '8px',
          lineHeight: '1.8',
          color: '#333',
        }}
      >
        <div>心理咨询师：乐可</div>
        <div>评定者：乐可</div>
        <div>报告日期：{formatDate(record.createdAt)}</div>
      </div>

      {/* ===== 底部备注 ===== */}
      <div
        style={{
          fontSize: '11px',
          textAlign: 'center',
          marginTop: '50px',
          color: '#333',
          lineHeight: '1.4',
        }}
      >
        {scale.remark || '注：本报告仅为自评筛查参考，不构成最终临床诊断，异常请立即前往正规精神科/心理科就诊'}
      </div>
    </div>
  );
};

export default ReportContent;
