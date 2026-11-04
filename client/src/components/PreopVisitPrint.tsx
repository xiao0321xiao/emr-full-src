import React from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatSurgeriesList } from '@client/src/utils/surgery-code';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { lookupIcd11ByName, formatDiagnosisDualCode } from '@client/src/data/icd-search';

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

  const tableStyle: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: FONT_SIZE,
    fontFamily: FONT,
    lineHeight: LINE_HEIGHT,
    color: '#000',
    tableLayout: 'fixed',
  };

  const cellStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '4px 8px',
    verticalAlign: 'middle',
    height: 28,
    fontSize: FONT_SIZE,
  };

  const labelStyle: React.CSSProperties = {
    ...cellStyle,
    width: '12%',
    textAlign: 'center',
    fontWeight: 'normal',
    background: '#fff',
    whiteSpace: 'nowrap',
  };

  const valueStyle: React.CSSProperties = {
    ...cellStyle,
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
        {/* 表头：院徽（左） + 医院名（中） + 英文名（院名下方） */}
        <div style={{ marginBottom: 4 }} className="no-break-inside">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
            }}
          >
            <Image
              src={nailongEmblem}
              alt="院徽"
              style={{
                width: 67,
                height: 67,
                borderRadius: '50%',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
            <div style={{ width: 420 }}>
              <div
                style={{
                  fontFamily: 'SimHei, "微软雅黑", "黑体", sans-serif',
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: '#000',
                  letterSpacing: '3px',
                  lineHeight: 1.3,
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  width: '100%',
                  display: 'block',
                }}
              >
                奶龙国第一人民医院
              </div>
              <div
                style={{
                  fontFamily: '"Palatino Linotype", Palatino, "Apple Garamond", "ITC Zapf Chancery", "URW Chancery L", "Brush Script MT", "Lucida Calligraphy", "Edwardian Script ITC", cursive',
                  fontSize: 13,
                  fontWeight: 600,
                  fontStyle: 'italic',
                  color: '#000',
                  letterSpacing: '0.5px',
                  lineHeight: 1.3,
                  marginTop: 4,
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  width: '100%',
                  display: 'block',
                }}
              >
                THE FIRST PEOPLE&apos;S HOSPITAL OF NAILONG
              </div>
            </div>
          </div>
        </div>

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
          <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
            姓名：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 40, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.patient || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
            性别：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 30, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.gender || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
            年龄：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 30, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.age || DASH}岁</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
            科别：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 50, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.dept || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
            病区：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 40, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
            床号：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 30, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.bedNo || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
            住院号：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 60, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.patientNo || DASH}</span>
          </span>
          <span style={{ flexShrink: 0 }}>　</span>
          <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
            入院日期：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 80, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.date || DASH}</span>
          </span>
        </div>

        {/* 标题 */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: 'SimHei, "微软雅黑", "黑体", sans-serif',
            fontSize: 20,
            fontWeight: 'bold',
            color: '#000',
            letterSpacing: '0.15em',
            lineHeight: 1.5,
            marginTop: 8,
            marginBottom: 6,
          }}
          className="no-break-inside"
        >
          术前访视记录单
        </div>

        {/* 信息表格 */}
        <table style={tableStyle} className="no-break-inside">
          <tbody>
            <tr>
              <td style={{ ...labelStyle, width: '14%' }}>访视单号</td>
              <td style={{ ...valueStyle, width: '36%' }}>{data.id || DASH}</td>
              <td style={{ ...labelStyle, width: '14%' }}>访视日期</td>
              <td style={valueStyle}>{data.date || DASH}</td>
            </tr>
            <tr>
              <td style={labelStyle}>手术名称</td>
              <td style={{ ...valueStyle, whiteSpace: 'normal' }} colSpan={3}>
                {surgeryNames}
              </td>
            </tr>
            <tr>
              <td style={labelStyle}>手术级别</td>
              <td style={valueStyle}>{get(data.surgeryLevel)}</td>
              <td style={labelStyle}>麻醉方式</td>
              <td style={valueStyle}>{data.anesthesiaType || DASH}</td>
            </tr>
            <tr>
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 6 }}>术前诊断</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 32,
                  verticalAlign: 'top',
                  paddingTop: 6,
                  whiteSpace: 'normal',
                }}
                colSpan={3}
              >
                {diagnosisNames}
              </td>
            </tr>
            <tr>
              <td style={labelStyle}>ASA分级</td>
              <td style={valueStyle}>{data.asa || DASH}</td>
              <td style={labelStyle}>风险等级</td>
              <td style={valueStyle}>{riskLabel(data.risk)}</td>
            </tr>
          </tbody>
        </table>

        {/* 一般情况（生命体征） */}
        <div style={sectionTitleStyle} className="no-break-inside">一、一般情况</div>
        <table style={tableStyle}>
          <tbody>
            <tr>
              <td style={{ ...labelStyle, width: '15%' }}>体温（℃）</td>
              <td style={{ ...valueStyle, width: '35%' }}>{get(data.temperature)}</td>
              <td style={{ ...labelStyle, width: '15%' }}>脉搏（次/分）</td>
              <td style={{ ...valueStyle, width: '35%' }}>{get(data.pulse)}</td>
            </tr>
            <tr>
              <td style={labelStyle}>呼吸（次/分）</td>
              <td style={valueStyle}>{get(data.respiration)}</td>
              <td style={labelStyle}>血压（mmHg）</td>
              <td style={valueStyle}>{get(data.bloodPressure)}</td>
            </tr>
            <tr>
              <td style={labelStyle}>SpO₂（%）</td>
              <td style={valueStyle}>{get(data.spo2)}</td>
              <td style={labelStyle}>身高（cm）</td>
              <td style={valueStyle}>{get(data.height)}</td>
            </tr>
            <tr>
              <td style={labelStyle}>体重（kg）</td>
              <td style={valueStyle}>{get(data.weight)}</td>
              <td style={labelStyle}>BMI</td>
              <td style={valueStyle}>{calcBmiDisplay()}</td>
            </tr>
            <tr>
              <td style={labelStyle}>心功能</td>
              <td style={valueStyle}>{get(data.heartFunction)}</td>
              <td style={labelStyle}>肺功能</td>
              <td style={valueStyle}>{get(data.lungFunction)}</td>
            </tr>
            <tr>
              <td style={labelStyle}>气道评估</td>
              <td style={valueStyle}>{get(data.airway)}</td>
              <td style={labelStyle}>血型</td>
              <td style={valueStyle}>{get(data.bloodType)}</td>
            </tr>
            <tr>
              <td style={labelStyle}>过敏史</td>
              <td style={{ ...valueStyle, whiteSpace: 'normal' }} colSpan={3}>
                {get(data.allergy)}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 既往史与用药史 */}
        <div style={sectionTitleStyle} className="no-break-inside">二、既往史与用药史</div>
        <table style={tableStyle}>
          <tbody>
            <tr>
              <td
                style={{
                  ...labelStyle,
                  width: '12%',
                  verticalAlign: 'top',
                  paddingTop: 6,
                }}
              >
                既往病史
              </td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 40,
                  verticalAlign: 'top',
                  paddingTop: 6,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {get(data.pastHistory)}
              </td>
            </tr>
            <tr>
              <td
                style={{
                  ...labelStyle,
                  verticalAlign: 'top',
                  paddingTop: 6,
                }}
              >
                用药史
              </td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 40,
                  verticalAlign: 'top',
                  paddingTop: 6,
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
        <table style={tableStyle}>
          <tbody>
            <tr>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 80,
                  verticalAlign: 'top',
                  padding: '8px 10px',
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
        <table style={tableStyle}>
          <tbody>
            <tr>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 80,
                  verticalAlign: 'top',
                  padding: '8px 10px',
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
        <table style={tableStyle}>
          <tbody>
            <tr>
              <td style={{ ...labelStyle, width: '15%' }}>禁食禁饮</td>
              <td style={{ ...valueStyle, width: '35%' }}>{get(data.fasting)}</td>
              <td style={{ ...labelStyle, width: '15%' }}>术前用药</td>
              <td style={{ ...valueStyle, width: '35%' }}>{get(data.premedication)}</td>
            </tr>
            <tr>
              <td style={labelStyle}>皮肤准备</td>
              <td style={valueStyle}>{get(data.skinPrep)}</td>
              <td style={labelStyle}>肠道准备</td>
              <td style={valueStyle}>{get(data.bowelPrep)}</td>
            </tr>
            <tr>
              <td style={labelStyle}>手术同意书</td>
              <td style={valueStyle}>{get(data.surgeryConsent)}</td>
              <td style={labelStyle}>麻醉同意书</td>
              <td style={valueStyle}>{get(data.anesthesiaConsent)}</td>
            </tr>
            <tr>
              <td style={labelStyle}>输血同意书</td>
              <td style={valueStyle}>{get(data.transfusionConsent)}</td>
              <td style={labelStyle}>&nbsp;</td>
              <td style={{ ...valueStyle, borderRight: '1px solid #000' }}>&nbsp;</td>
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
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
              <span style={{ color: '#000', fontWeight: 500 }}>访视医师签名：</span>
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
                    marginLeft: '20px',
                  }}
                />
              ) : null}
            </div>
            <div style={{ textAlign: 'right', marginTop: 6, fontSize: 12, color: '#000', fontWeight: 400 }}>
              日期：{formatDate(data.date)}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PreopVisitPrint;
