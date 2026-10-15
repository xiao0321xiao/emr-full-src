import React from 'react';
import type { GetAssessmentResponse } from '@shared/api.interface';
import type { ScaleConfig, ScaleFactor } from '@client/src/data/scales';
import { AlertTriangle, ShieldCheck, Clock, FileText, User, Calendar } from 'lucide-react';

export interface ReportContentProps {
  scaleKey: string;
  scale: ScaleConfig;
  record: GetAssessmentResponse;
  showActions?: boolean;
}

const getLevelColor = (level: string): string => {
  const l = level;
  if (l.includes('阴性') || l.includes('无') || l.includes('正常') || l.includes('良好')) {
    return '#2f855a';
  }
  if (l.includes('轻度') || l.includes('中等') || l.includes('中度') || l.includes('可能')) {
    return '#dd6b20';
  }
  if (l.includes('重度') || l.includes('严重') || l.includes('阳性') || l.includes('高') || l.includes('极重')) {
    return '#c53030';
  }
  return '#2b6cb0';
};

const getReliabilityText = (level: string): string => {
  switch (level) {
    case 'high':
      return '高';
    case 'medium':
      return '中';
    case 'low':
      return '低';
    default:
      return '未知';
  }
};

const getReliabilityColor = (level: string): string => {
  switch (level) {
    case 'high':
      return '#2f855a';
    case 'medium':
      return '#dd6b20';
    case 'low':
      return '#c53030';
    default:
      return '#718096';
  }
};

const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
};

const ReportContent: React.FC<ReportContentProps> = ({ scale, record }) => {
  const levelColor = getLevelColor(record.resultLevel);
  const isScl90 = scale.specialReport === 'scl90';

  // SCL-90 专用计算
  const scl90Stats = (() => {
    if (!isScl90) return null;
    const answers = record.answers;
    // SCL-90 评分: 0-4 分制或 1-5 分制? 看 optionType 是 5 (0-4) 还是 1-5
    // 从 scales.ts 看 options 是 ['无','轻度','中度','偏重','严重']，对应 score 0-4
    // 阳性项目数: 得分 >= 1 的题数 (即有症状的题目数)
    // 但学界常模用的是 1-5 分制 (选项 1=无 到 5=严重), 阳性项目数是 >=2 的题数
    // 这里按 0-4 制 => 阳性项目 = 得分 >= 1 的题数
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
      totalAvg: totalAvg.toFixed(2),
      positiveAvg: positiveAvg.toFixed(2),
    };
  })();

  const renderBasicInfo = () => (
    <div className="border-b border-gray-200 pb-6 mb-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[16px] text-gray-700">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-gray-400" />
          <span className="text-gray-500">姓名：</span>
          <span className="font-medium">{record.isAnonymous ? '匿名' : record.userName}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-500">性别：</span>
          <span className="font-medium">{record.gender || '-'}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-500">年龄：</span>
          <span className="font-medium">{record.age || '-'}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-gray-500">测评日期：</span>
          <span className="font-medium">{formatDate(record.createdAt)}</span>
        </div>
      </div>
    </div>
  );

  const renderDiagnosis = () => (
    <div
      className="rounded-lg p-6 mb-6"
      style={{ backgroundColor: `${levelColor}12`, borderLeft: `4px solid ${levelColor}` }}
    >
      <div className="flex items-start gap-4">
        <AlertTriangle className="w-8 h-8 flex-shrink-0 mt-0.5" style={{ color: levelColor }} />
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[16px] text-gray-600">总分</span>
            <span className="text-3xl font-bold" style={{ color: levelColor }}>
              {record.totalScore}
            </span>
          </div>
          <div className="text-2xl font-bold mb-2" style={{ color: levelColor }}>
            {record.resultLevel}
          </div>
          <p className="text-[16px] text-gray-700 leading-[1.8]">
            {record.resultDiagnosis}
          </p>
        </div>
      </div>
    </div>
  );

  const renderScl90Table = () => {
    if (!scl90Stats || !scale.factors) return null;
    const factorEntries = Object.entries(scale.factors);

    return (
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#2b6cb0]" />
          维度分析（因子分）
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[15px]">
            <thead>
              <tr className="bg-[#2b6cb0] text-white">
                <th className="border border-gray-200 px-4 py-3 text-left font-medium">因子名称</th>
                <th className="border border-gray-200 px-4 py-3 text-center font-medium">因子分</th>
                <th className="border border-gray-200 px-4 py-3 text-center font-medium">均分</th>
                <th className="border border-gray-200 px-4 py-3 text-center font-medium">参考常模</th>
                <th className="border border-gray-200 px-4 py-3 text-center font-medium">结果解释</th>
              </tr>
            </thead>
            <tbody>
              {factorEntries.map(([name, factor]: [string, ScaleFactor], idx: number) => {
                const rawScore = record.factorScores[name] ?? 0;
                const count = factor.count || 1;
                const avgScore = rawScore / count;
                const norm = factor.norm ?? 0;
                const isPositive = avgScore >= 2;
                return (
                  <tr key={name} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="border border-gray-200 px-4 py-3 text-gray-800">{name}</td>
                    <td className="border border-gray-200 px-4 py-3 text-center font-medium">
                      {rawScore.toFixed(1)}
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-center font-medium">
                      {avgScore.toFixed(2)}
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-center text-gray-600">
                      {factor.normText || norm.toFixed(2)}
                    </td>
                    <td
                      className="border border-gray-200 px-4 py-3 text-center font-medium"
                      style={{ color: isPositive ? '#c53030' : '#2f855a' }}
                    >
                      {isPositive ? '筛查阳性' : '正常范围'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4 p-4 bg-gray-50 rounded-lg grid grid-cols-2 md:grid-cols-4 gap-4 text-[15px]">
          <div>
            <span className="text-gray-500">总分：</span>
            <span className="font-bold text-gray-800">{record.totalScore}</span>
          </div>
          <div>
            <span className="text-gray-500">总均分：</span>
            <span className="font-bold text-gray-800">{scl90Stats.totalAvg}</span>
          </div>
          <div>
            <span className="text-gray-500">阳性项目数：</span>
            <span className="font-bold text-gray-800">{scl90Stats.positiveItems}</span>
          </div>
          <div>
            <span className="text-gray-500">阳性症状均分：</span>
            <span className="font-bold text-gray-800">{scl90Stats.positiveAvg}</span>
          </div>
        </div>
        <p className="mt-3 text-[14px] text-gray-500 leading-[1.8]">
          注：因子分 ≥ 2 分提示可能存在该因子相关症状，筛查阳性。参考常模来自全国常模研究数据。
        </p>
      </div>
    );
  };

  const renderGenericDimensions = () => {
    if (!scale.factors || Object.keys(scale.factors).length === 0) return null;
    const factorEntries = Object.entries(scale.factors);

    return (
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#2b6cb0]" />
          维度分析
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[15px]">
            <thead>
              <tr className="bg-[#2b6cb0] text-white">
                <th className="border border-gray-200 px-4 py-3 text-left font-medium">因子名称</th>
                <th className="border border-gray-200 px-4 py-3 text-center font-medium">原始分</th>
                {factorEntries.some(([, f]) => f.count) && (
                  <th className="border border-gray-200 px-4 py-3 text-center font-medium">均分</th>
                )}
                {factorEntries.some(([, f]) => f.normText) && (
                  <th className="border border-gray-200 px-4 py-3 text-center font-medium">参考常模</th>
                )}
                <th className="border border-gray-200 px-4 py-3 text-center font-medium">结果解释</th>
              </tr>
            </thead>
            <tbody>
              {factorEntries.map(([name, factor]: [string, ScaleFactor], idx: number) => {
                const rawScore = record.factorScores[name] ?? 0;
                const count = factor.count || 1;
                const avgScore = factor.count ? rawScore / factor.count : null;
                const hasAvgColumn = factorEntries.some(([, f]) => f.count);
                const hasNormColumn = factorEntries.some(([, f]) => f.normText);
                const isAboveNorm = factor.norm !== undefined && (avgScore ?? rawScore) > factor.norm;
                let interpretation = '正常范围';
                let color = '#2f855a';
                if (factor.norm !== undefined) {
                  const val = avgScore ?? rawScore;
                  if (val > factor.norm * 1.5) {
                    interpretation = '显著高于常模';
                    color = '#c53030';
                  } else if (val > factor.norm) {
                    interpretation = '高于常模';
                    color = '#dd6b20';
                  } else if (val < factor.norm * 0.7) {
                    interpretation = '低于常模';
                    color = '#dd6b20';
                  } else {
                    interpretation = '正常范围';
                    color = '#2f855a';
                  }
                }
                return (
                  <tr key={name} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="border border-gray-200 px-4 py-3 text-gray-800">{name}</td>
                    <td className="border border-gray-200 px-4 py-3 text-center font-medium">{rawScore}</td>
                    {hasAvgColumn && (
                      <td className="border border-gray-200 px-4 py-3 text-center">
                        {avgScore !== null ? avgScore.toFixed(2) : '-'}
                      </td>
                    )}
                    {hasNormColumn && (
                      <td className="border border-gray-200 px-4 py-3 text-center text-gray-600">
                        {factor.normText || '-'}
                      </td>
                    )}
                    <td
                      className="border border-gray-200 px-4 py-3 text-center font-medium"
                      style={{ color }}
                    >
                      {factor.norm !== undefined ? interpretation : (factor.desc || '-')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderSuggestion = () => (
    <div className="mb-8">
      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-[#2b6cb0]" />
        专业建议
      </h3>
      <div className="bg-blue-50 rounded-lg p-6 text-[16px] text-gray-700 leading-[1.8]">
        {record.resultSuggestion}
      </div>
    </div>
  );

  const renderReliability = () => {
    if (!record.reliability) return null;
    const rel = record.reliability;
    const relColor = getReliabilityColor(rel.level);
    const avgTimeSec = (rel.avgTimePerQuestion / 1000).toFixed(1);
    return (
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#2b6cb0]" />
          作答可靠性评估
        </h3>
        <div className="border border-gray-200 rounded-lg p-6">
          <div className="flex flex-wrap items-center gap-6 mb-4">
            <div>
              <span className="text-gray-500 text-[15px]">可靠性等级：</span>
              <span className="text-xl font-bold" style={{ color: relColor }}>
                {getReliabilityText(rel.level)}
              </span>
            </div>
            <div>
              <span className="text-gray-500 text-[15px]">平均答题时间：</span>
              <span className="font-medium text-gray-800">{avgTimeSec} 秒/题</span>
            </div>
          </div>
          <p className="text-[15px] text-gray-600 leading-[1.8]">{rel.details}</p>
        </div>
      </div>
    );
  };

  const renderSignature = () => (
    <div className="mt-12 pt-6 border-t border-gray-200">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[16px] text-gray-700">
        <div>
          <span className="text-gray-500">心理咨询师：</span>
          <span className="font-medium">乐可</span>
        </div>
        <div>
          <span className="text-gray-500">评定者：</span>
          <span className="font-medium">乐可</span>
        </div>
        <div>
          <span className="text-gray-500">报告日期：</span>
          <span className="font-medium">{formatDate(record.createdAt)}</span>
        </div>
      </div>
    </div>
  );

  const renderRemark = () => {
    if (!scale.remark) return null;
    return (
      <div className="mt-6 pt-6 border-t border-dashed border-gray-300">
        <p className="text-[13px] text-gray-500 leading-[1.8]">{scale.remark}</p>
      </div>
    );
  };

  return (
    <div
      id="report-content"
      className="bg-white rounded-lg shadow-sm p-8 md:p-12 mx-auto"
      style={{
        maxWidth: '800px',
        fontFamily: '"Source Han Serif CN", "Noto Serif SC", "SimSun", "宋体", serif',
        lineHeight: '1.8',
      }}
    >
      {/* 报告标题 */}
      <div className="text-center mb-8 pb-6 border-b-2 border-[#2b6cb0]">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{scale.name}</h1>
        <p className="text-xl text-[#2b6cb0] font-medium">测 评 报 告</p>
      </div>

      {/* 基本信息 */}
      {renderBasicInfo()}

      {/* 诊断提示 */}
      {renderDiagnosis()}

      {/* 维度分析 */}
      {isScl90 ? renderScl90Table() : renderGenericDimensions()}

      {/* 专业建议 */}
      {renderSuggestion()}

      {/* 可靠性评估 */}
      {renderReliability()}

      {/* 签名区 */}
      {renderSignature()}

      {/* 底部备注 */}
      {renderRemark()}
    </div>
  );
};

export default ReportContent;
