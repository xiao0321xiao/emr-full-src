import React from 'react';
import type { GetAssessmentResponse } from '@shared/api.interface';
import type { ScaleConfig } from '@client/src/data/scales';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { Image } from '@client/src/components/ui/image';
import { EMBLEM_SRC } from '@client/src/utils/hospital-assets';
import { generateReportNo } from '@client/src/utils/reportExport';
import DoctorSignature from './DoctorSignature';

/* ------------------------------------------------------------------ */
/* 风险评估表（暴力、自杀、外走）测试报告                                  */
/* 版式对齐湘雅二院打印件：抬头 + 患者信息行 + 项目/项目得分表               */
/* + 评估结果（总分 + 暴力/自杀/外走 三段）+ 双签 + 病案复印专用章            */
/* ------------------------------------------------------------------ */

interface RiskDimension {
  /** 报告里的行标题 */
  label: string;
  /** 量表配置里的因子名 */
  factorName: string;
  score: number;
  max: number;
  grade: '低' | '中' | '高' | '极高';
  /** 等级描述（低风险/中等风险/高风险/极高风险） */
  gradeText: string;
  /** 处置建议句 */
  advice: string;
}

const pad2 = (n: number): string => String(n).padStart(2, '0');

const formatDay = (dateStr: string): string => {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '-';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

const formatCnDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '-';
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
};

const formatAgeText = (age: string): string => {
  const raw = String(age ?? '').trim();
  if (!raw) return '-';
  if (/[岁天月周]/.test(raw)) return raw;
  return `${raw}岁`;
};

/** 单维度分级：每个维度 5 个条目 × 0-3 分，满分 15 分 */
const gradeDimension = (label: string, factorName: string, score: number, max: number): RiskDimension => {
  const ratio = max > 0 ? score / max : 0;
  let grade: '低' | '中' | '高' | '极高';
  if (ratio >= 0.67) grade = '极高';
  else if (ratio >= 0.4) grade = '高';
  else if (ratio >= 0.2) grade = '中';
  else grade = '低';
  if (score <= 0) grade = '低';

  const adviceMap: Record<string, Record<string, string>> = {
    暴力风险: {
      低: '患者目前无明显暴力风险，需继续观察。',
      中: '患者存在中等暴力风险，需采取防范措施，关注情绪变化与冲动控制。',
      高: '患者存在高暴力风险，需采取防范措施，并做出应对攻击的计划。',
      极高: '患者存在极高暴力风险，需采取防范措施，加强监护并评估保护性约束，并做出应对暴力事件的预案。',
    },
    自杀风险: {
      低: '患者目前无明显自杀风险，需继续观察。',
      中: '患者存在中等自杀风险，需采取防范措施，加强危险物品管理。',
      高: '患者存在高自杀风险，需采取防范措施，清除危险物品并加强监护。',
      极高: '患者存在极高自杀风险，需采取防范措施，加强监护，并做出应对相关风险事件的预案。',
    },
    外走风险: {
      低: '患者目前无明显外走风险，需继续观察。',
      中: '患者为外走中等风险，需采取防范措施。',
      高: '患者存在高外走风险，需采取防范措施，加强门禁与陪护管理。',
      极高: '患者存在极高外走风险，需采取防范措施，加强监护，并做出应对擅自离院事件的预案。',
    },
  };

  const gradeText = grade === '中' ? '中等风险' : `${grade}风险`;

  return {
    label,
    factorName,
    score,
    max,
    grade,
    gradeText,
    advice: adviceMap[label]?.[grade] ?? '',
  };
};

export interface RiskAssessmentReportProps {
  scale: ScaleConfig;
  record: GetAssessmentResponse;
  totalScore: number;
  factorScores: Record<string, number>;
  createdAt: string;
  testerName?: string;
  reviewerName?: string;
  editable?: boolean;
  onTesterChange?: (name: string | null) => void;
  onReviewerChange?: (name: string | null) => void;
  department?: string;
  containerId?: string;
  hideHeader?: boolean;
  hideFooter?: boolean;
}

const RiskAssessmentReport: React.FC<RiskAssessmentReportProps> = ({
  scale,
  record,
  totalScore,
  factorScores,
  createdAt,
  testerName,
  reviewerName,
  editable = false,
  onTesterChange,
  onReviewerChange,
  department,
  containerId,
  hideHeader = false,
  hideFooter = false,
}) => {
  const answers: number[] = Array.isArray(record.answers) ? record.answers : [];

  const scoreOf = (factorName: string): number => {
    const saved = factorScores?.[factorName];
    if (typeof saved === 'number' && !Number.isNaN(saved)) return saved;
    const indexes = scale.factors?.[factorName]?.index;
    if (Array.isArray(indexes) && indexes.length > 0) {
      return indexes.reduce((sum, index) => sum + (answers[index] ?? 0), 0);
    }
    return 0;
  };

  const maxOf = (factorName: string): number => {
    const count = scale.factors?.[factorName]?.count
      ?? scale.factors?.[factorName]?.index?.length
      ?? 5;
    return Math.max(count * 3, 1);
  };

  const dimensions: RiskDimension[] = [
    gradeDimension('暴力风险', '暴力攻击风险', scoreOf('暴力攻击风险'), maxOf('暴力攻击风险')),
    gradeDimension('自杀风险', '自杀自伤风险', scoreOf('自杀自伤风险'), maxOf('自杀自伤风险')),
    gradeDimension('外走风险', '外走风险', scoreOf('外走风险'), maxOf('外走风险')),
  ];

  const total = typeof totalScore === 'number' && !Number.isNaN(totalScore) ? totalScore : 0;
  const name = record.isAnonymous ? '匿名' : record.userName || '-';
  const gender = record.gender || '-';
  const ageText = formatAgeText(record.age);
  const dept = (department || '').trim() || '-';
  const inpatientNo = (record.inpatientNo || '').trim() || '-';

  const reportStyles: React.CSSProperties = {
    fontFamily: '"SimSun", "宋体", "Microsoft YaHei", sans-serif',
    fontSize: '14px',
    lineHeight: 1.6,
    color: '#1a1a1a',
    background: '#fff',
    padding: '18mm 16mm',
    width: '210mm',
    minHeight: '297mm',
    margin: '0 auto',
    boxSizing: 'border-box',
    position: 'relative',
  };

  const infoItemStyle: React.CSSProperties = {
    fontSize: '14px',
    color: '#1a1a1a',
    whiteSpace: 'nowrap',
  };

  const thStyle: React.CSSProperties = {
    borderTop: '1.4px solid #333',
    borderBottom: '1px solid #c9c9c9',
    padding: '9px 6px',
    fontSize: '15px',
    fontWeight: 700,
    textAlign: 'center',
    background: '#f4f4f4',
  };

  const tdStyle: React.CSSProperties = {
    borderBottom: '1px solid #dcdcdc',
    padding: '9px 6px',
    fontSize: '15px',
    textAlign: 'center',
    color: '#1a1a1a',
  };

  const resultLabelStyle: React.CSSProperties = {
    fontSize: '14.5px',
    fontWeight: 700,
    margin: '14px 0 2px',
    color: '#1a1a1a',
  };

  const resultTextStyle: React.CSSProperties = {
    fontSize: '14.5px',
    color: '#1a1a1a',
    lineHeight: 1.75,
  };

  const reportNo = generateReportNo(record.id || 'unknown', createdAt);

  return (
    <div id={containerId || 'report-content'} className="report-content risk-report" style={reportStyles}>
      <style>{`
        @page { size: A4 portrait; margin: 18mm; }
        @media print {
          html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
          .risk-report { box-shadow: none !important; margin: 0 !important; width: 100% !important; padding: 0 !important; min-height: auto !important; }
          .risk-report .risk-seal { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        }
        @media screen and (max-width: 768px) {
          .risk-report { width: 210mm !important; min-width: 210mm !important; max-width: none !important; }
        }
      `}</style>

      {!hideHeader && (
        <>
          {/* 编号（右上角），与本院其他测评报告抬头一致 */}
          <div style={{ textAlign: 'right', fontSize: '12px', marginBottom: '6px', color: '#333' }}>
            编号：{reportNo}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              margin: '0 0 10px',
            }}
          >
            <img
              src={EMBLEM_SRC}
              alt="院徽"
              style={{ width: 44, height: 44, objectFit: 'contain', flexShrink: 0 }}
            />
            <div style={{ textAlign: 'center', lineHeight: 1.15, display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch' }}>
              <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 2, color: '#111827', whiteSpace: 'nowrap' }}>
                奶龙国奶蛙市第一人民医院
              </div>
              <div
                style={{
                  width: '100%',
                  marginTop: 2,
                  fontSize: 9.5,
                  fontWeight: 500,
                  letterSpacing: 0,
                  color: '#6b7280',
                  whiteSpace: 'nowrap',
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                }}
              >
                NAILONGGUO NAIWA CITY FIRST PEOPLE&apos;S HOSPITAL
              </div>
            </div>
          </div>

          <div
            style={{
              fontSize: '24px',
              fontWeight: 'bold',
              textAlign: 'center',
              letterSpacing: 4,
              color: '#000',
              margin: '2px 0 4px',
            }}
          >
            风险评估表(暴力、自杀、外走)测试报告
          </div>

          {/* 分隔线 + 测评日期（右上角），与本院其他测评报告抬头一致 */}
          <div style={{ position: 'relative', borderBottom: '2px solid #333', marginTop: 26, marginBottom: 12 }}>
            <span
              style={{
                position: 'absolute',
                right: 0,
                bottom: '6px',
                fontSize: '13px',
                color: '#333',
                whiteSpace: 'nowrap',
                lineHeight: 1,
              }}
            >
              测评日期：{formatCnDate(createdAt)}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '2px 0',
              fontSize: '13px',
              lineHeight: 2,
              marginBottom: '8px',
              color: '#333',
            }}
          >
            <div style={infoItemStyle}>姓名：{name}</div>
            <div style={infoItemStyle}>性别：{gender}</div>
            <div style={infoItemStyle}>年龄：{ageText}</div>
            <div style={infoItemStyle}>科室：{dept}</div>
            <div style={infoItemStyle}>住院号：{inpatientNo}</div>
          </div>
        </>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
        <thead>
          <tr>
            <th style={{ ...thStyle, width: '50%' }}>项目</th>
            <th style={{ ...thStyle, width: '50%' }}>项目得分</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={tdStyle}>总分</td>
            <td style={tdStyle}>{total}</td>
          </tr>
          {dimensions.map((dim) => (
            <tr key={dim.label}>
              <td style={tdStyle}>{dim.label}</td>
              <td style={tdStyle}>{dim.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ height: 2, background: '#333', margin: '0 0 16px' }} />

      <div style={{ fontSize: '15px', fontWeight: 700, margin: '0 0 8px' }}>评估结果：</div>

      <div style={{ ...resultTextStyle, margin: '0 0 4px' }}>总分：{total}。</div>

      {dimensions.map((dim) => (
        <div key={dim.label}>
          <div style={resultLabelStyle}>{dim.label}</div>
          <div style={resultTextStyle}>{dim.advice}</div>
        </div>
      ))}

      {!hideFooter && (
        <div style={{ position: 'relative', marginTop: 30 }}>
          <div
            style={{
              borderTop: '1.4px solid #333',
              paddingTop: 12,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'flex-end',
              gap: 18,
              fontSize: '14px',
              color: '#1a1a1a',
              minHeight: 64,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ whiteSpace: 'nowrap' }}>评估者：</span>
              {editable ? (
                <DoctorSignature
                  doctorName={testerName}
                  showImage={!!testerName}
                  editable
                  buttonMode
                  label="选择护士"
                  personKind="nurse"
                  onSelect={(doc) => onTesterChange?.(doc.name)}
                  onRevoke={() => onTesterChange?.(null)}
                />
              ) : testerName ? (
                <Image
                  src={getDoctorSignature(testerName)}
                  alt="签名"
                  style={{ maxHeight: '40px', maxWidth: '140px', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent', backgroundImage: 'none' }}
                />
              ) : (
                <span style={{ color: '#999', fontSize: 12 }}>未签</span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ whiteSpace: 'nowrap' }}>审核者：</span>
              {editable ? (
                <DoctorSignature
                  doctorName={reviewerName}
                  showImage={!!reviewerName}
                  editable
                  buttonMode
                  label="选择护士"
                  personKind="nurse"
                  onSelect={(doc) => onReviewerChange?.(doc.name)}
                  onRevoke={() => onReviewerChange?.(null)}
                />
              ) : reviewerName ? (
                <Image
                  src={getDoctorSignature(reviewerName)}
                  alt="签名"
                  style={{ maxHeight: '40px', maxWidth: '140px', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent', backgroundImage: 'none' }}
                />
              ) : (
                <span style={{ color: '#999', fontSize: 12 }}>未签</span>
              )}
            </div>

            <div style={{ whiteSpace: 'nowrap' }}>
              执行时间：{formatDay(createdAt)}
            </div>
          </div>

          {/* 病案复印专用章：压在落款文字上方 */}
          <div
            className="risk-seal"
            style={{
              position: 'absolute',
              right: 6,
              bottom: -14,
              width: 118,
              height: 118,
              borderRadius: '50%',
              border: '2.5px solid rgba(200, 36, 36, 0.78)',
              color: 'rgba(200, 36, 36, 0.85)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transform: 'rotate(-9deg)',
              pointerEvents: 'none',
              userSelect: 'none',
              background: 'transparent',
            }}
          >
            <div style={{ fontSize: 8, letterSpacing: 0.3, lineHeight: 1.15, textAlign: 'center' }}>
              奶龙国奶蛙市
            </div>
            <div style={{ fontSize: 8, letterSpacing: 0.3, lineHeight: 1.15, textAlign: 'center', marginBottom: 3 }}>
              第一人民医院
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, lineHeight: 1.28, textAlign: 'center' }}>
              病案复印
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, lineHeight: 1.28, textAlign: 'center' }}>
              专用章
            </div>
          </div>
        </div>
      )}

      {!hideFooter && (
        <div style={{ marginTop: 26, fontSize: '11px', color: '#9a9a9a', textAlign: 'center' }}>
          测评时间：{formatCnDate(createdAt)}　注：本表用于护理风险分级与防范，非诊断工具
        </div>
      )}
    </div>
  );
};

export default RiskAssessmentReport;
