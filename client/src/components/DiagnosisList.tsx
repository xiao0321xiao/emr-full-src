import React from 'react';

interface DiagnosisListProps {
  value: string;
  className?: string;
}

/**
 * 将换行分隔的诊断文本转换为带编号的列表展示
 * 用于报告/打印等展示场景
 */
export const DiagnosisList: React.FC<DiagnosisListProps> = ({ value, className = '' }) => {
  const lines = value
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    return <span className={className}>-</span>;
  }

  return (
    <div className={`whitespace-pre-wrap ${className}`}>
      {lines.map((line, index) => (
        <div key={index} className="flex items-baseline gap-1">
          <span className="flex-shrink-0 min-w-[20px] text-right">{index + 1}.</span>
          <span className="flex-1">{line}</span>
        </div>
      ))}
    </div>
  );
};

/**
 * 纯函数版本：将换行分隔的诊断文本转为带编号的字符串
 * @param value 换行分隔的诊断字符串
 * @returns 带编号的诊断字符串，每行一个诊断
 */
export function formatDiagnosisWithNumber(value: string): string {
  const lines = value
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) return '';

  return lines.map((line, index) => `${index + 1}. ${line}`).join('\n');
}
