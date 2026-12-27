import React from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatSurgeriesList } from '@client/src/utils/surgery-code';
import { Image } from '@client/src/components/ui/image';
import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';


interface DiagnosisItem {
  key: string;
  name: string;
  code?: string;
}

interface PreopVisitPrintProps {
  data: {
    id: string;
    patient: string;
    gender: string;
    age: number | string;
    dept: string;
    bedNo: string;
    patientNo: string;
    surgeries: string[];
    surgeryLevel?: string;
    date: string;
    admissionDate?: string;
    dischargeDate?: string;
    anesthetist: string;
    anesthesiaType: string;
    diagnosis: DiagnosisItem[];
    asa: string;
    risk?: string;
    evaluation?: string;
    advice?: string;
    temperature?: string;
    pulse?: string;
    respiration?: string;
    bloodPressure?: string;
    spo2?: string;
    height?: string;
    weight?: string;
    bmi?: string;
    heartFunction?: string;
    lungFunction?: string;
    airway?: string;
    bloodType?: string;
    allergy?: string;
    pastHistory?: string;
    medication?: string;
    fasting?: string;
    premedication?: string;
    skinPrep?: string;
    bowelPrep?: string;
    surgeryConsent?: string;
    anesthesiaConsent?: string;
    transfusionConsent?: string;
  };
  embedded?: boolean;
  className?: string;
}

const DASH = '—';

const formatDiagnosisWithCode = (diagnosis: DiagnosisItem[]): string =>
  diagnosis.map((d) => d.name).join('、');

import { formatCnDate } from '@client/src/utils/format-cn-datetime';

const riskLabel = (risk?: string): string => {
  if (!risk) return DASH;
  const map: Record<string, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险',
  };
  return map[risk] || DASH;
};

export const PreopVisitPrint: React.FC<PreopVisitPrintProps> = ({
  data,
  className = '',
}) => {
  const FONT = '"SimSun", "宋体", serif';
  const FONT_SIZE = 12;
  const LINE_HEIGHT = 1.5;

  const outerStyle: React.CSSProperties = {
    width: '210mm',
    minHeight: '297mm',
    padding: '12mm 15mm',
    background: '#fff',
    color: '#000',
    margin: '0 auto',
    boxSizing: 'border-box',
    position: 'relative',
    fontFamily: FONT,
    fontSize: FONT_SIZE,
    lineHeight: LINE_HEIGHT,
    WebkitPrintColorAdjust: 'exact',
    printColorAdjust: 'exact',
  };

  const labelStyle: React.CSSProperties = {
    width: '12%',
    whiteSpace: 'nowrap',
    background: '#fff',
    color: '#000',
  };

  const valueStyle: React.CSSProperties = {
    textAlign: 'left',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    overflowWrap: 'anywhere',
    lineHeight: 1.5,
    backgroundColor: '#fff',
    color: '#000',
    padding: '4px 6px',
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontFamily: FONT,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 10,
    marginBottom: 4,
    lineHeight: 1.4,
    borderBottom: '2px solid #000',
    paddingBottom: 2,
  };

  const diagnosisNames = data.diagnosis?.length
    ? formatDiagnosisWithCode(data.diagnosis)
    : DASH;
  const surgeryNames = data.surgeries?.length
    ? formatSurgeriesList(data.surgeries)
    : DASH;

  const visitorSigSrc = data.anesthetist
    ? getSignatureByName(data.anesthetist, 'anesthesia')
    : '';

  const get = (v: string | number | undefined): string => {
    if (v === undefined || v === null || v === '') return DASH;
    return String(v);
  };

  const calcBmiDisplay = (): string => {
    if (data.bmi) return data.bmi;
    if (data.weight && data.height && Number(data.height) > 0) {
      return (Number(data.weight) / Math.pow(Number(data.height) / 100, 2)).toFixed(1);
    }
    return DASH;
  };

  return (
    <div className={`preop-visit-print ${className || ''}`} style={{ fontFamily: FONT }}>
      {/* 表格线：屏幕预览与打印都显示，避免外部样式表缺失时表格全无线 */}
      <style>{`
        .preop-visit-print .print-table,
        .preop-visit-print .print-table th,
        .preop-visit-print .print-table td { border: 0.5pt solid #1a202c !important; }
        .preop-visit-print .print-table { border-collapse: collapse !important; }
      `}</style>
      <div style={outerStyle}>
        <PrintDocumentHeader
          title="术前访视记录单"
          cnFontSize={24}
          cnLetterSpacing="3px"
          enFontSize={13}
          enLetterSpacing="0.5px"
          titleFontSize={20}
          titleLetterSpacing="0.15em"
          showDivider={false}
          nameBlockWidthRatio={0.8}
          className="no-break-inside"
        />

        {/* 患者信息行 */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            rowGap: '2px',
            columnGap: '0',
            fontFamily: FONT,
            fontSize: 12,
            color: '#000',
            padding: '4px 0',
            marginTop: 4,
          }}
          className="no-break-inside"
        >
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label">姓名：</span><span className="print-value" style={{ minWidth: 40, textAlign: 'center' }}>{data.patient || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label">性别：</span><span className="print-value" style={{ minWidth: 30, textAlign: 'center' }}>{data.gender || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label">年龄：</span><span className="print-value" style={{ minWidth: 30, textAlign: 'center' }}>{data.age || DASH}岁</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label">科别：</span><span className="print-value" style={{ minWidth: 50, textAlign: 'center' }}>{data.dept || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label">病区：</span><span className="print-value" style={{ minWidth: 40, textAlign: 'center' }}>{DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label">床号：</span><span className="print-value" style={{ minWidth: 30, textAlign: 'center' }}>{data.bedNo || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label">住院号：</span><span className="print-value" style={{ minWidth: 60, textAlign: 'center' }}>{data.patientNo || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label">入院日期：</span><span className="print-value" style={{ minWidth: 80, textAlign: 'center' }}>{data.admissionDate || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label">出院日期：</span><span className="print-value" style={{ minWidth: 80, textAlign: 'center' }}>{data.dischargeDate || DASH}</span>
          </span>
        </div>

        {/* 信息表格 */}
        <table className="print-table no-break-inside" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <th style={{ ...labelStyle, width: '14%' }}>访视单号</th>
              <td style={{ ...valueStyle, width: '36%' }}>{data.id || DASH}</td>
              <th style={{ ...labelStyle, width: '14%' }}>访视日期</th>
              <td style={valueStyle}>{data.date || DASH}</td>
            </tr>
            <tr>
              <th style={labelStyle}>手术名称</th>
              <td style={{ ...valueStyle, whiteSpace: 'normal' }} colSpan={3}>
                {surgeryNames}
              </td>
            </tr>
            <tr>
              <th style={labelStyle}>手术级别</th>
              <td style={valueStyle}>{get(data.surgeryLevel)}</td>
              <th style={labelStyle}>麻醉方式</th>
              <td style={valueStyle}>{data.anesthesiaType || DASH}</td>
            </tr>
            <tr>
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>术前诊断</th>
              <td
                style={{
                  minHeight: 32,
                  verticalAlign: 'top',
                  whiteSpace: 'normal',
                }}
                colSpan={3}
              >
                {diagnosisNames}
              </td>
            </tr>
            <tr>
              <th style={labelStyle}>ASA分级</th>
              <td style={valueStyle}>{data.asa || DASH}</td>
              <th style={labelStyle}>风险等级</th>
              <td style={valueStyle}>{riskLabel(data.risk)}</td>
            </tr>
          </tbody>
        </table>

        {/* 一般情况（生命体征） */}
        <div style={sectionTitleStyle} className="no-break-inside">一、一般情况</div>
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <th style={{ ...labelStyle, width: '15%' }}>体温（℃）</th>
              <td style={{ ...valueStyle, width: '35%' }}>{get(data.temperature)}</td>
              <th style={{ ...labelStyle, width: '15%' }}>脉搏（次/分）</th>
              <td style={{ ...valueStyle, width: '35%' }}>{get(data.pulse)}</td>
            </tr>
            <tr>
              <th style={labelStyle}>呼吸（次/分）</th>
              <td style={valueStyle}>{get(data.respiration)}</td>
              <th style={labelStyle}>血压（mmHg）</th>
              <td style={valueStyle}>{get(data.bloodPressure)}</td>
            </tr>
            <tr>
              <th style={labelStyle}>SpO₂（%）</th>
              <td style={valueStyle}>{get(data.spo2)}</td>
              <th style={labelStyle}>身高（cm）</th>
              <td style={valueStyle}>{get(data.height)}</td>
            </tr>
            <tr>
              <th style={labelStyle}>体重（kg）</th>
              <td style={valueStyle}>{get(data.weight)}</td>
              <th style={labelStyle}>BMI</th>
              <td style={valueStyle}>{calcBmiDisplay()}</td>
            </tr>
            <tr>
              <th style={labelStyle}>心功能</th>
              <td style={valueStyle}>{get(data.heartFunction)}</td>
              <th style={labelStyle}>肺功能</th>
              <td style={valueStyle}>{get(data.lungFunction)}</td>
            </tr>
            <tr>
              <th style={labelStyle}>气道评估</th>
              <td style={valueStyle}>{get(data.airway)}</td>
              <th style={labelStyle}>血型</th>
              <td style={valueStyle}>{get(data.bloodType)}</td>
            </tr>
            <tr>
              <th style={labelStyle}>过敏史</th>
              <td style={{ whiteSpace: 'normal' }} colSpan={3}>
                {get(data.allergy)}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 既往史与用药史 */}
        <div style={sectionTitleStyle} className="no-break-inside">二、既往史与用药史</div>
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <th
                style={{
                  ...labelStyle,
                  width: '12%',
                  verticalAlign: 'top',
                }}
              >
                既往病史
              </th>
              <td
                style={{
                  minHeight: 40,
                  verticalAlign: 'top',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {get(data.pastHistory)}
              </td>
            </tr>
            <tr>
              <th
                style={{
                  ...labelStyle,
                  verticalAlign: 'top',
                }}
              >
                用药史
              </th>
              <td
                style={{
                  minHeight: 40,
                  verticalAlign: 'top',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {get(data.medication)}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 麻醉前评估 */}
        <div style={sectionTitleStyle} className="no-break-inside">三、麻醉前评估</div>
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td
                style={{
                  minHeight: 80,
                  verticalAlign: 'top',
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.7,
                }}
              >
                {data.evaluation || DASH}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 麻醉计划与注意事项 */}
        <div style={sectionTitleStyle} className="no-break-inside">四、麻醉计划与注意事项</div>
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td
                style={{
                  minHeight: 80,
                  verticalAlign: 'top',
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.7,
                }}
              >
                {data.advice || DASH}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 术前准备 */}
        <div style={sectionTitleStyle} className="no-break-inside">五、术前准备</div>
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <th style={{ ...labelStyle, width: '15%' }}>禁食禁饮</th>
              <td style={{ ...valueStyle, width: '35%' }}>{get(data.fasting)}</td>
              <th style={{ ...labelStyle, width: '15%' }}>术前用药</th>
              <td style={{ ...valueStyle, width: '35%' }}>{get(data.premedication)}</td>
            </tr>
            <tr>
              <th style={labelStyle}>皮肤准备</th>
              <td style={valueStyle}>{get(data.skinPrep)}</td>
              <th style={labelStyle}>肠道准备</th>
              <td style={valueStyle}>{get(data.bowelPrep)}</td>
            </tr>
            <tr>
              <th style={labelStyle}>手术同意书</th>
              <td style={valueStyle}>{get(data.surgeryConsent)}</td>
              <th style={labelStyle}>麻醉同意书</th>
              <td style={valueStyle}>{get(data.anesthesiaConsent)}</td>
            </tr>
            <tr>
              <th style={labelStyle}>输血同意书</th>
              <td style={valueStyle}>{get(data.transfusionConsent)}</td>
              <th style={labelStyle}>&nbsp;</th>
              <td>&nbsp;</td>
            </tr>
          </tbody>
        </table>

        {/* 签名区：右下角 */}
        <div
          style={{
            marginTop: 28,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
          className="no-break-inside"
        >
          <div style={{ minWidth: 260, fontFamily: FONT, fontSize: 12, color: '#000' }}>
            {/* 签名行 */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, minHeight: 56 }}>
              <span className="print-label" style={{ color: '#000', fontWeight: 500, textAlign: 'left' }}>访视医师签名：</span>
              <div style={{
                flex: 1,
                minHeight: 56,
                borderBottom: '1px solid #000',
                position: 'relative',
                paddingBottom: 2,
                display: 'flex',
                alignItems: 'flex-end',
                gap: 6,
                overflow: 'visible',
              }}>
                {data.anesthetist && (
                  <span style={{ paddingLeft: 4, flexShrink: 0, whiteSpace: 'nowrap' }}>
                    {data.anesthetist}
                  </span>
                )}
                {visitorSigSrc ? (
                  <div
                    style={{
                      width: 160,
                      minWidth: 160,
                      maxWidth: 160,
                      height: 48,
                      minHeight: 48,
                      maxHeight: 48,
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Image
                      src={visitorSigSrc}
                      alt="访视医师签名"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        width: 'auto',
                        height: 'auto',
                        objectFit: 'contain',
                        backgroundColor: 'transparent',
                        display: 'block',
                        margin: '0 auto',
                      }}
                    />
                  </div>
                ) : null}
              </div>
            </div>
            {/* 日期行：左对齐签名标签 */}
            <div className="print-label-row" style={{ alignItems: 'flex-end', marginTop: 6 }}>
              <span className="print-label" style={{ color: '#000', fontWeight: 500, visibility: 'hidden' }}>访视医师签名：</span>
              <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: 4 }}>
                <span className="print-label" style={{ color: '#000', fontWeight: 400 }}>日　　期：</span>
                <span className="print-value" style={{ paddingLeft: 4, borderBottomColor: '#000' }}>
                  {formatCnDate(data.date)}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PreopVisitPrint;
