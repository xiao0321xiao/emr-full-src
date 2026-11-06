import React from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
import { PrintSignatureColumn } from '@client/src/components/print/PrintSignatureColumn';

interface VitalRecord {
  id: string;
  time: string;
  hr: number;
  sbp: number;
  dbp: number;
  spo2: number;
  rr: number;
  temp: number;
  depth: string;
  drug: string;
  infusion: string;
  urine: string;
  remark: string;
}

interface DrugRecord {
  id: string;
  name: string;
  dose: string;
  route: string;
  time: string;
  admin: string;
}

interface AnesthesiaPrintProps {
  data: {
    patient: string;
    gender: string;
    age: number | string;
    dept: string;
    bedNo?: string;
    patientNo?: string;
    surgeries: string[];
    surgeon?: string;
    surgeryDate?: string;
    anesthesiaType: string;
    anesthetist: string;
    anesthesiaStartTime?: string;
    anesthesiaEndTime?: string;
    premedication?: string;
    vitalRecords: VitalRecord[];
    drugRecords: DrugRecord[];
    bloodLoss?: string;
    infusionVolume?: string;
    transfusionVolume?: string;
    urineVolume?: string;
    anesthesiaEffect?: string;
    awakeningTime?: string;
    extubationTime?: string;
    awakeningScore?: string;
    signatureDate?: string;
  };
  className?: string;
}

const DASH = '—';

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const AnesthesiaPrint: React.FC<AnesthesiaPrintProps> = ({
  data,
  className = '',
}) => {
  const FONT = '"SimSun", "宋体", serif';
  const FONT_SIZE = 13;
  const LINE_HEIGHT = 1.6;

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

  const labelStyle: React.CSSProperties = {
    width: '10%',
    whiteSpace: 'nowrap',
    fontWeight: 'bold',
    textAlign: 'center',
  };

  const valueStyle: React.CSSProperties = {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    maxWidth: 0,
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontFamily: FONT,
    fontSize: 15,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 14,
    marginBottom: 6,
    paddingLeft: 8,
    borderLeft: '4px solid #000',
    lineHeight: 1.4,
  };

  const thCenterStyle: React.CSSProperties = {
    textAlign: 'center',
    fontWeight: 'bold',
    whiteSpace: 'nowrap',
  };

  const tdCenterStyle: React.CSSProperties = {
    textAlign: 'center',
    whiteSpace: 'nowrap',
  };

  const surgeryNames = data.surgeries?.join('、') || DASH;

  const anesthesiologistSigSrc = data.anesthetist
    ? getSignatureByName(data.anesthetist, 'anesthesia')
    : '';
  const surgeonSigSrc = data.surgeon
    ? getSignatureByName(data.surgeon, 'doctor')
    : '';

  const get = (v: string | number | undefined): string => {
    if (v === undefined || v === null || v === '') return DASH;
    return String(v);
  };

  // 默认5个时间点
  const defaultVitalPoints = [
    { label: '诱导前', hr: 75, sbp: 120, dbp: 80, spo2: 98, etco2: 38, temp: '36.5' },
    { label: '诱导后', hr: 68, sbp: 105, dbp: 65, spo2: 100, etco2: 35, temp: '36.4' },
    { label: '切皮时', hr: 82, sbp: 130, dbp: 85, spo2: 99, etco2: 37, temp: '36.4' },
    { label: '术中30min', hr: 72, sbp: 115, dbp: 75, spo2: 99, etco2: 36, temp: '36.3' },
    { label: '术毕', hr: 78, sbp: 125, dbp: 82, spo2: 98, etco2: 38, temp: '36.2' },
  ];

  // 如果有生命体征记录，取前5条或最近5条
  const displayVitals = data.vitalRecords && data.vitalRecords.length > 0
    ? data.vitalRecords.slice(0, 5).map((r) => ({
        label: r.time,
        hr: r.hr,
        sbp: r.sbp,
        dbp: r.dbp,
        spo2: r.spo2,
        etco2: DASH,
        temp: r.temp || DASH,
      }))
    : defaultVitalPoints;

  const signatureDateVal = data.signatureDate || formatDate(data.surgeryDate) || '';

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        <PrintDocumentHeader
          title="麻醉记录单"
          cnFontSize={24}
          cnLetterSpacing="2px"
          enFontSize={13}
          enLetterSpacing="1.5px"
          titleFontSize={20}
          titleLetterSpacing="0.15em"
          showDivider={true}
          dividerWidth="3px"
          hospitalBlockWidth={420}
          subtitleContent={
            <div
              style={{
                width: '100%',
                textAlign: 'center',
                marginBottom: 4,
              }}
              className="no-break-inside"
            >
              <div
                style={{
                  fontFamily: '"SimSun", "宋体", "Songti SC", serif',
                  fontSize: 12.5,
                  color: '#000',
                  whiteSpace: 'nowrap',
                  lineHeight: 1.4,
                  letterSpacing: '0.5px',
                }}
              >
                科室：{data.dept || DASH}　　手术日期：{formatDate(data.surgeryDate) || DASH}　　麻醉方式：{data.anesthesiaType || DASH}
              </div>
              <div
                style={{
                  fontFamily: "'Palatino', 'Book Antiqua', Georgia, serif",
                  fontSize: 10.5,
                  fontStyle: 'italic',
                  color: '#000',
                  whiteSpace: 'nowrap',
                  lineHeight: 1.4,
                  marginTop: 2,
                }}
              >
                Department: {data.dept || DASH}　　Surgery Date: {formatDate(data.surgeryDate) || DASH}　　Anesthesia: {data.anesthesiaType || DASH}
              </div>
            </div>
          }
          className="no-break-inside"
        />

        {/* 患者信息表格 */}
        <table className="print-table">
          <tbody>
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, width: '9%' }}>姓名</th>
              <td style={{ ...valueStyle, width: '11%' }}>{data.patient || DASH}</td>
              <th style={{ ...labelStyle, width: '7%' }}>性别</th>
              <td style={{ ...valueStyle, width: '8%' }}>{data.gender || DASH}</td>
              <th style={{ ...labelStyle, width: '8%' }}>年龄</th>
              <td style={{ ...valueStyle, width: '9%' }}>{data.age || DASH}岁</td>
              <th style={{ ...labelStyle, width: '9%' }}>科室</th>
              <td style={{ ...valueStyle, width: '39%' }}>{data.dept || DASH}</td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>床号</th>
              <td style={valueStyle}>{get(data.bedNo)}</td>
              <th style={labelStyle}>住院号</th>
              <td style={valueStyle}>{get(data.patientNo)}</td>
              <th style={labelStyle}>手术日期</th>
              <td style={{ ...valueStyle, minHeight: 32, whiteSpace: 'normal' }} colSpan={3}>{surgeryNames}</td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>手术名称</th>
              <td style={{ ...valueStyle, minHeight: 32, whiteSpace: 'normal', lineHeight: 1.5 }} colSpan={7}>{surgeryNames}</td>
            </tr>
          </tbody>
        </table>

        {/* 麻醉信息 */}
        <div style={sectionTitleStyle} className="no-break-inside">麻醉信息</div>
        <table className="print-table">
          <tbody>
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, width: '15%' }}>麻醉方式</th>
              <td style={{ ...valueStyle, width: '40%' }}>{data.anesthesiaType || DASH}</td>
              <th style={{ ...labelStyle, width: '15%' }}>麻醉医师</th>
              <td style={{ ...valueStyle, width: '30%' }}>{data.anesthetist || DASH}</td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>麻醉开始</th>
              <td style={valueStyle}>{get(data.anesthesiaStartTime)}</td>
              <th style={labelStyle}>麻醉结束</th>
              <td style={valueStyle}>{get(data.anesthesiaEndTime)}</td>
            </tr>
          </tbody>
        </table>

        {/* 术前用药 */}
        <div style={sectionTitleStyle} className="no-break-inside">术前用药</div>
        <table className="print-table">
          <tbody>
            <tr className="no-break-inside">
              <th style={{ ...thCenterStyle, width: '15%' }}>药物名称</th>
              <th style={{ ...thCenterStyle, width: '10%' }}>剂量</th>
              <th style={{ ...thCenterStyle, width: '12%' }}>时间</th>
              <th style={{ ...thCenterStyle, width: '10%' }}>途径</th>
              <td style={{ ...valueStyle, width: '53%', textAlign: 'left' }}>
                {data.premedication || DASH}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 麻醉用药 */}
        <div style={sectionTitleStyle} className="no-break-inside">麻醉用药</div>
        <table className="print-table">
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thCenterStyle, width: '6%' }}>序号</th>
              <th style={{ ...thCenterStyle, width: '28%' }}>药物名称</th>
              <th style={{ ...thCenterStyle, width: '12%' }}>剂量</th>
              <th style={{ ...thCenterStyle, width: '16%' }}>给药时间</th>
              <th style={{ ...thCenterStyle, width: '14%' }}>给药途径</th>
              <th style={{ ...thCenterStyle, width: '24%' }}>备注</th>
            </tr>
          </thead>
          <tbody>
            {data.drugRecords && data.drugRecords.length > 0 ? (
              data.drugRecords.map((drug, idx) => (
                <tr key={drug.id} className="no-break-inside">
                  <td style={tdCenterStyle}>{idx + 1}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{drug.name}</td>
                  <td style={tdCenterStyle}>{drug.dose}</td>
                  <td style={tdCenterStyle}>{drug.time}</td>
                  <td style={tdCenterStyle}>{drug.route}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{drug.admin || DASH}</td>
                </tr>
              ))
            ) : (
              <tr className="no-break-inside">
                <td style={tdCenterStyle}>1</td>
                <td style={{ whiteSpace: 'nowrap' }}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{DASH}</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* 术中监测记录 */}
        <div style={sectionTitleStyle} className="no-break-inside">术中监测记录</div>
        <table className="print-table">
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thCenterStyle, width: '18%' }}>时间</th>
              <th style={{ ...thCenterStyle, width: '18%' }}>BP(mmHg)</th>
              <th style={{ ...thCenterStyle, width: '16%' }}>HR(次/分)</th>
              <th style={{ ...thCenterStyle, width: '16%' }}>SpO₂(%)</th>
              <th style={{ ...thCenterStyle, width: '18%' }}>ETCO₂(mmHg)</th>
              <th style={{ ...thCenterStyle, width: '14%' }}>体温(℃)</th>
            </tr>
          </thead>
          <tbody>
            {displayVitals.map((v, idx) => (
              <tr key={idx} className="no-break-inside">
                <td style={tdCenterStyle}>{v.label}</td>
                <td style={tdCenterStyle}>
                  {v.sbp && v.dbp ? `${v.sbp}/${v.dbp}` : DASH}
                </td>
                <td style={tdCenterStyle}>{v.hr || DASH}</td>
                <td style={tdCenterStyle}>{v.spo2 || DASH}</td>
                <td style={tdCenterStyle}>{v.etco2 || DASH}</td>
                <td style={tdCenterStyle}>{v.temp || DASH}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 麻醉小结 */}
        <div style={sectionTitleStyle} className="no-break-inside">麻醉小结</div>
        <table className="print-table">
          <tbody>
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, width: '15%' }}>麻醉效果</th>
              <td style={{ ...valueStyle, width: '25%' }}>{get(data.anesthesiaEffect)}</td>
              <th style={{ ...labelStyle, width: '18%' }}>术中出血量</th>
              <td style={{ ...valueStyle, width: '42%' }}>{get(data.bloodLoss)} ml</td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>输液量</th>
              <td style={valueStyle}>{get(data.infusionVolume)} ml</td>
              <th style={labelStyle}>输血量</th>
              <td style={valueStyle}>{get(data.transfusionVolume)} ml</td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>尿量</th>
              <td style={valueStyle} colSpan={3}>{get(data.urineVolume)} ml</td>
            </tr>
          </tbody>
        </table>

        {/* 苏醒情况 */}
        <div style={sectionTitleStyle} className="no-break-inside">苏醒情况</div>
        <table className="print-table">
          <tbody>
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, width: '18%' }}>苏醒时间</th>
              <td style={{ ...valueStyle, width: '32%' }}>{get(data.awakeningTime)}</td>
              <th style={{ ...labelStyle, width: '18%' }}>拔管时间</th>
              <td style={{ ...valueStyle, width: '32%' }}>{get(data.extubationTime)}</td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>苏醒质量评分</th>
              <td style={valueStyle} colSpan={3}>{get(data.awakeningScore)}</td>
            </tr>
          </tbody>
        </table>

        {/* 签名区 - 两栏等宽 */}
        <div
          style={{
            marginTop: 28,
            display: 'flex',
            gap: 20,
            alignItems: 'stretch',
          }}
          className="no-break-inside"
        >
          <div style={{ flex: '1 1 50%', minWidth: 0 }}>
            <PrintSignatureColumn
              signLabel="麻醉医师"
              name={data.anesthetist || ''}
              sigSrc={anesthesiologistSigSrc}
              dateValue={signatureDateVal}
              dateLabel="日期"
              labelWidth="6em"
              fontFamily={FONT}
              dateFontFamily={FONT}
              fontSize={FONT_SIZE}
            />
          </div>
          <div style={{ flex: '1 1 50%', minWidth: 0 }}>
            <PrintSignatureColumn
              signLabel="手术医师"
              name={data.surgeon || ''}
              sigSrc={surgeonSigSrc}
              dateValue={signatureDateVal}
              dateLabel="日期"
              labelWidth="6em"
              fontFamily={FONT}
              dateFontFamily={FONT}
              fontSize={FONT_SIZE}
            />
          </div>
        </div>

        {/* 底部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 30 }} className="no-break-inside" />

      </div>
    </div>
  );
};

export default AnesthesiaPrint;
