import React from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatSurgeriesList } from '@client/src/utils/surgery-code';

import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
import { lookupIcd11ByName, formatDiagnosisDualCode } from '@client/src/data/icd-search';
import { Image } from '@client/src/components/ui/image';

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
    ward?: string;
    bedNo: string;
    patientNo: string;
    surgeries: string[];
    surgeryLevel?: string;
    date: string;
    admissionDate?: string;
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
  diagnosis.map((d) =>
    formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name)),
  ).join('、');

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}年${String(d.getMonth() + 1).padStart(2, '0')}月${String(d.getDate()).padStart(2, '0')}日`;
};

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
  };

  const labelStyle: React.CSSProperties = {
    width: '12%',
    whiteSpace: 'nowrap',
    background: '#fff',
  };

  const valueStyle: React.CSSProperties = {
    textAlign: 'left',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontFamily: FONT,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 10,
    marginBottom: 4,
    lineHeight: 1.4,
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

  const deriveWard = (ward?: string, dept?: string): string => {
    if (ward) return ward;
    if (!dept) return '';
    if (dept === '内科') return '内一病区';
    if (dept === '外科') return '外一病区';
    if (dept.endsWith('科')) return `${dept}一病区`;
    return `${dept}一病区`;
  };

  const displayWard = deriveWard(data.ward, data.dept);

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
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        <PrintDocumentHeader
          title="术前访视记录单"
          cnFontSize={24}
          cnLetterSpacing="2px"
          enFontSize={13}
          enLetterSpacing="0.5px"
          titleFontSize={20}
          titleLetterSpacing="0.15em"
          showDivider={false}
          hospitalBlockWidth={420}
          className="no-break-inside"
        />

        {/* 患者信息行 */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            rowGap: '2px',
            columnGap: '0',
            fontFamily: FONT,
            fontSize: 12,
            color: '#000',
            padding: '4px 0',
            borderBottom: '1px solid #000',
            marginTop: 4,
          }}
          className="no-break-inside"
        >
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label" style={{ display: 'inline-block', width: '4em', textAlign: 'justify', textAlignLast: 'justify', whiteSpace: 'nowrap', flexShrink: 0 }}>姓名：</span><span className="print-value" style={{ minWidth: 40, textAlign: 'center' }}>{data.patient || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label" style={{ display: 'inline-block', width: '4em', textAlign: 'justify', textAlignLast: 'justify', whiteSpace: 'nowrap', flexShrink: 0 }}>性别：</span><span className="print-value" style={{ minWidth: 30, textAlign: 'center' }}>{data.gender || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label" style={{ display: 'inline-block', width: '4em', textAlign: 'justify', textAlignLast: 'justify', whiteSpace: 'nowrap', flexShrink: 0 }}>年龄：</span><span className="print-value" style={{ minWidth: 30, textAlign: 'center' }}>{data.age || DASH}岁</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label" style={{ display: 'inline-block', width: '4em', textAlign: 'justify', textAlignLast: 'justify', whiteSpace: 'nowrap', flexShrink: 0 }}>科别：</span><span className="print-value" style={{ minWidth: 50, textAlign: 'center' }}>{data.dept || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label" style={{ display: 'inline-block', width: '4em', textAlign: 'justify', textAlignLast: 'justify', whiteSpace: 'nowrap', flexShrink: 0 }}>病区：</span><span className="print-value" style={{ minWidth: 40, textAlign: 'center' }}>{displayWard || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label" style={{ display: 'inline-block', width: '4em', textAlign: 'justify', textAlignLast: 'justify', whiteSpace: 'nowrap', flexShrink: 0 }}>床号：</span><span className="print-value" style={{ minWidth: 30, textAlign: 'center' }}>{data.bedNo || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label" style={{ display: 'inline-block', width: '4em', textAlign: 'justify', textAlignLast: 'justify', whiteSpace: 'nowrap', flexShrink: 0 }}>住院号：</span><span className="print-value" style={{ minWidth: 60, textAlign: 'center' }}>{data.patientNo || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span className="print-label-row" style={{ flexShrink: 0, color: '#000' }}>
            <span className="print-label" style={{ display: 'inline-block', width: '5em', textAlign: 'justify', textAlignLast: 'justify', whiteSpace: 'nowrap', flexShrink: 0 }}>入院日期：</span><span className="print-value" style={{ minWidth: 80, textAlign: 'center' }}>{data.admissionDate || DASH}</span>
          </span>
        </div>

        {/* 信息表格 */}
        <table className="print-table no-break-inside">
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
        <div style={sectionTitleStyle} className="no-break-inside">一般情况</div>
        <table className="print-table">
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
        <div style={sectionTitleStyle} className="no-break-inside">既往史与用药史</div>
        <table className="print-table">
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
        <div style={sectionTitleStyle} className="no-break-inside">麻醉前评估</div>
        <table className="print-table">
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
        <div style={sectionTitleStyle} className="no-break-inside">麻醉计划与注意事项</div>
        <table className="print-table">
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
        <div style={sectionTitleStyle} className="no-break-inside">术前准备</div>
        <table className="print-table">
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
          <div style={{ width: 260, fontFamily: FONT, fontSize: 12, color: '#000' }}>
            {/* 签名行 */}
            <div style={{ display: 'flex', alignItems: 'flex-end', minHeight: 44, gap: 6 }}>
              <span style={{
                flexShrink: 0,
                width: '6em',
                minWidth: '6em',
                textAlign: 'justify',
                textAlignLast: 'justify',
                textJustify: 'inter-character',
                color: '#000',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                paddingBottom: 2,
                lineHeight: 1.5,
              }}>
                访视医师签名：
              </span>
              <div style={{
                flex: 1,
                minWidth: 0,
                minHeight: 40,
                borderBottom: '1px solid #000',
                paddingBottom: 2,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: 6,
              }}>
                {data.anesthetist && (
                  <span style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
                    {data.anesthetist}
                  </span>
                )}
                {visitorSigSrc ? (
                  <Image
                    src={visitorSigSrc}
                    alt="访视医师签名"
                    style={{
                      maxHeight: 36,
                      height: 36,
                      width: 'auto',
                      objectFit: 'contain',
                      backgroundColor: 'transparent',
                      display: 'block',
                      flexShrink: 0,
                      opacity: 0.9,
                    }}
                    onError={(e) => {
                      const img = e.currentTarget;
                      img.style.display = 'none';
                      const fb = img.nextElementSibling as HTMLElement | null;
                      if (fb) fb.style.display = 'inline-block';
                    }}
                  />
                ) : null}
                {visitorSigSrc && (
                  <span
                    style={{
                      display: 'none',
                      fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
                      fontSize: 26,
                      color: '#000',
                      lineHeight: 1.1,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {data.anesthetist}
                  </span>
                )}
                {!visitorSigSrc && data.anesthetist && (
                  <span
                    style={{
                      fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
                      fontSize: 26,
                      color: '#000',
                      lineHeight: 1.1,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {data.anesthetist}
                  </span>
                )}
              </div>
            </div>
            {/* 日期行：标签与签名标签同宽，左端对齐 */}
            <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 10, minHeight: 44, gap: 6 }}>
              <span style={{
                flexShrink: 0,
                width: '6em',
                minWidth: '6em',
                textAlign: 'justify',
                textAlignLast: 'justify',
                textJustify: 'inter-character',
                color: '#000',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                paddingBottom: 2,
                lineHeight: 1.5,
              }}>
                日　　期：
              </span>
              <div style={{
                flex: 1,
                minWidth: 0,
                minHeight: 40,
                borderBottom: '1px solid #000',
                paddingBottom: 2,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
              }}>
                <span style={{
                  fontFamily: FONT,
                  fontSize: FONT_SIZE,
                  color: '#000',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                }}>
                  {formatDate(data.date)}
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
