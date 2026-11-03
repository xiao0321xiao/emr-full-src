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
    heartFunction?: string;
    airway?: string;
    allergy?: string;
    pastHistory?: string;
    medication?: string;
    fasting?: string;
    premedication?: string;
    skinPrep?: string;
    bowelPrep?: string;
    surgeryConsent?: string;
    anesthesiaConsent?: string;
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
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const PreopVisitPrint: React.FC<PreopVisitPrintProps> = ({
  data,
  className = '',
}) => {
  const FONT = '"SimSun", "宋体", serif';
  const FONT_SIZE = 14;
  const LINE_HEIGHT = 1.7;

  const outerStyle: React.CSSProperties = {
    width: '210mm',
    minHeight: '297mm',
    padding: '15mm 18mm',
    background: '#fff',
    color: '#000',
    margin: '0 auto',
    boxSizing: 'border-box',
    position: 'relative',
  };

  const tableStyle: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: FONT_SIZE,
    fontFamily: FONT,
    lineHeight: LINE_HEIGHT,
    color: '#000',
  };

  const cellStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '6px 10px',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
    height: 36,
  };

  const labelStyle: React.CSSProperties = {
    ...cellStyle,
    width: '12%',
    textAlign: 'center',
    fontWeight: 'normal',
    background: 'transparent',
    fontSize: FONT_SIZE,
  };

  const valueStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'left',
    fontSize: FONT_SIZE,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontFamily: FONT,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 16,
    marginBottom: 8,
    paddingLeft: 8,
    borderLeft: '4px solid #000',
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

  const SignLine: React.FC<{
    label: string;
    name?: string;
    sigSrc?: string;
  }> = ({ label, name, sigSrc }) => (
    <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end' }} className="no-break-inside">
      <span style={{ flexShrink: 0, whiteSpace: 'nowrap', fontFamily: FONT, fontSize: FONT_SIZE, color: '#000' }}>
        {label}：
      </span>
      <div
        style={{
          flex: 1,
          borderBottom: '1px solid #000',
          position: 'relative',
          height: 44,
          minWidth: 140,
        }}
      >
        {sigSrc && name ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 4,
              transform: 'translateX(-50%)',
              width: 120,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Image
              src={sigSrc}
              alt={`${name || ''}签名`}
              style={{
                maxWidth: '100%',
                maxHeight: 36,
                height: 36,
                width: 'auto',
                objectFit: 'contain',
                backgroundColor: 'transparent',
                display: 'block',
              }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );

  const get = (v: string | number | undefined): string => {
    if (v === undefined || v === null || v === '') return DASH;
    return String(v);
  };

  const yesNo = (v: string | undefined): string => {
    if (!v) return DASH;
    return v;
  };

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        {/* 医院名称 */}
        <div style={{ textAlign: 'center', marginBottom: 6 }} className="no-break-inside">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <Image
              src={nailongEmblem}
              alt="院徽"
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
            <div style={{ textAlign: 'left' }}>
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: 26,
                  fontWeight: 'bold',
                  color: '#000',
                  letterSpacing: '0.12em',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                }}
              >
                奶龙国第一人民医院
              </div>
              <div
                style={{
                  fontFamily: 'Georgia, serif',
                  fontSize: 11,
                  fontWeight: 'normal',
                  color: '#333',
                  letterSpacing: '0.2em',
                  lineHeight: 1.4,
                  marginTop: 4,
                  whiteSpace: 'nowrap',
                }}
              >
                NAILONG FIRST PEOPLE&apos;S HOSPITAL
              </div>
            </div>
          </div>
        </div>

        {/* 标题 */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: FONT,
            fontSize: 24,
            fontWeight: 'bold',
            color: '#000',
            letterSpacing: '0.5em',
            paddingLeft: '0.5em',
            lineHeight: 1.5,
            marginTop: 10,
            marginBottom: 6,
          }}
          className="no-break-inside"
        >
          术 前 访 视 记 录 单
        </div>

        {/* 顶部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 6, marginBottom: 16 }} className="no-break-inside" />

        {/* 患者信息表格 */}
        <table style={tableStyle}>
          <tbody>
            {/* 第1行 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>姓名</td>
              <td style={valueStyle}>{data.patient || DASH}</td>
              <td style={labelStyle}>性别</td>
              <td style={valueStyle}>{data.gender || DASH}</td>
              <td style={labelStyle}>年龄</td>
              <td style={valueStyle}>{data.age || DASH}岁</td>
              <td style={labelStyle}>科室</td>
              <td style={valueStyle}>{data.dept || DASH}</td>
            </tr>
            {/* 第2行 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>床号</td>
              <td style={valueStyle}>{data.bedNo || DASH}</td>
              <td style={labelStyle}>住院号</td>
              <td style={valueStyle}>{data.patientNo || DASH}</td>
              <td style={labelStyle}>手术日期</td>
              <td style={valueStyle} colSpan={3}>
                {data.date || DASH}
              </td>
            </tr>
            {/* 第3行：手术名称 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>手术名称</td>
              <td style={{ ...valueStyle, minHeight: 36 }} colSpan={7}>
                {surgeryNames}
              </td>
            </tr>
            {/* 第4行：麻醉方式 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>麻醉方式</td>
              <td style={valueStyle} colSpan={7}>
                {data.anesthesiaType || DASH}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 术前诊断 */}
        <div style={sectionTitleStyle} className="no-break-inside">术前诊断</div>
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td
                style={{
                  ...valueStyle,
                  minHeight: 50,
                  verticalAlign: 'top',
                  paddingTop: 10,
                }}
              >
                {diagnosisNames}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 生命体征 */}
        <div style={sectionTitleStyle} className="no-break-inside">生命体征</div>
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, width: '12.5%' }}>体温</td>
              <td style={{ ...valueStyle, width: '12.5%' }}>{get(data.temperature)} ℃</td>
              <td style={{ ...labelStyle, width: '12.5%' }}>脉搏</td>
              <td style={{ ...valueStyle, width: '12.5%' }}>{get(data.pulse)} 次/分</td>
              <td style={{ ...labelStyle, width: '12.5%' }}>呼吸</td>
              <td style={{ ...valueStyle, width: '12.5%' }}>{get(data.respiration)} 次/分</td>
              <td style={{ ...labelStyle, width: '12.5%' }}>血压</td>
              <td style={{ ...valueStyle, width: '12.5%' }}>{get(data.bloodPressure)} mmHg</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>SpO₂</td>
              <td style={valueStyle}>{get(data.spo2)} %</td>
              <td style={labelStyle}>身高</td>
              <td style={valueStyle}>{get(data.height)} cm</td>
              <td style={labelStyle}>体重</td>
              <td style={valueStyle}>{get(data.weight)} kg</td>
              <td style={labelStyle}>BMI</td>
              <td style={valueStyle}>
                {data.weight && data.height && Number(data.height) > 0
                  ? (Number(data.weight) / Math.pow(Number(data.height) / 100, 2)).toFixed(1)
                  : DASH}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 麻醉评估 */}
        <div style={sectionTitleStyle} className="no-break-inside">麻醉评估</div>
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td style={labelStyle}>ASA分级</td>
              <td style={valueStyle}>{data.asa || DASH}</td>
              <td style={labelStyle}>心功能分级</td>
              <td style={valueStyle}>{get(data.heartFunction)}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>气道评估</td>
              <td style={valueStyle}>{get(data.airway)}</td>
              <td style={labelStyle}>过敏史</td>
              <td style={valueStyle}>{get(data.allergy)}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>既往病史</td>
              <td style={{ ...valueStyle, minHeight: 44, verticalAlign: 'top', paddingTop: 10 }} colSpan={3}>
                {get(data.pastHistory)}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>用药史</td>
              <td style={{ ...valueStyle, minHeight: 44, verticalAlign: 'top', paddingTop: 10 }} colSpan={3}>
                {get(data.medication)}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 10 }}>麻醉评估意见</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 70,
                  verticalAlign: 'top',
                  paddingTop: 10,
                }}
                colSpan={3}
              >
                {get(data.evaluation)}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 术前准备情况 */}
        <div style={sectionTitleStyle} className="no-break-inside">术前准备情况</div>
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td style={labelStyle}>禁食禁饮</td>
              <td style={valueStyle}>{yesNo(data.fasting)}</td>
              <td style={labelStyle}>术前用药</td>
              <td style={valueStyle}>{get(data.premedication)}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>皮肤准备</td>
              <td style={valueStyle}>{yesNo(data.skinPrep)}</td>
              <td style={labelStyle}>肠道准备</td>
              <td style={valueStyle}>{yesNo(data.bowelPrep)}</td>
            </tr>
          </tbody>
        </table>

        {/* 知情同意确认 */}
        <div style={sectionTitleStyle} className="no-break-inside">知情同意确认</div>
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td style={labelStyle}>手术同意书</td>
              <td style={valueStyle}>{yesNo(data.surgeryConsent)}</td>
              <td style={labelStyle}>麻醉同意书</td>
              <td style={valueStyle}>{yesNo(data.anesthesiaConsent)}</td>
            </tr>
          </tbody>
        </table>

        {/* 访视建议 */}
        {data.advice && (
          <>
            <div style={sectionTitleStyle} className="no-break-inside">访视建议</div>
            <table style={tableStyle}>
              <tbody>
                <tr className="no-break-inside">
                  <td
                    style={{
                      ...valueStyle,
                      minHeight: 50,
                      verticalAlign: 'top',
                      paddingTop: 10,
                    }}
                  >
                    {data.advice}
                  </td>
                </tr>
              </tbody>
            </table>
          </>
        )}

        {/* 访视医师签名 + 访视日期 */}
        <div
          style={{
            marginTop: 32,
            display: 'flex',
            justifyContent: 'space-between',
            gap: 32,
          }}
          className="no-break-inside"
        >
          <SignLine
            label="访视医师"
            name={data.anesthetist}
            sigSrc={visitorSigSrc}
          />
          <SignLine label="访视日期" name={formatDate(data.date)} />
        </div>

        {/* 底部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 30 }} className="no-break-inside" />

        {/* 页码标记 */}
        <div
          style={{
            textAlign: 'center',
            marginTop: 12,
            fontFamily: FONT,
            fontSize: 12,
            color: '#666',
          }}
          className="no-break-inside"
        >
          第 1 页 / 共 1 页
        </div>
      </div>
    </div>
  );
};

export default PreopVisitPrint;
