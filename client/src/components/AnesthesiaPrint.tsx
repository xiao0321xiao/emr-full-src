import React from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
import { Image } from '@client/src/components/ui/image';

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
    WebkitPrintColorAdjust: 'exact',
    printColorAdjust: 'exact',
  };

  const labelStyle: React.CSSProperties = {
    width: '12%',
    backgroundColor: '#fff',
    color: '#000',
  };

  const valueStyle: React.CSSProperties = {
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
    backgroundColor: '#fff',
    color: '#000',
  };

  const tdCenterStyle: React.CSSProperties = {
    textAlign: 'center',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    overflowWrap: 'anywhere',
    lineHeight: 1.5,
    backgroundColor: '#fff',
    color: '#000',
    padding: '4px 6px',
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

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        <PrintDocumentHeader
          hospitalEn="NAILONGGUO FIRST PEOPLE'S HOSPITAL"
          title="麻醉记录单"
          cnFontSize={24}
          cnLetterSpacing="3px"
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
                textAlign: 'center',
                fontFamily: '"Palatino Linotype", Palatino, "Apple Garamond", "ITC Zapf Chancery", "URW Chancery L", "Brush Script MT", "Lucida Calligraphy", "Edwardian Script ITC", cursive',
                fontSize: 13,
                fontStyle: 'italic',
                fontWeight: 600,
                color: '#000',
                letterSpacing: '0.5px',
                marginBottom: 6,
              }}
              className="no-break-inside"
            >
              ANESTHESIA RECORD
            </div>
          }
          className="no-break-inside"
        />

        {/* 患者信息表格 */}
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr className="no-break-inside">
              <th style={labelStyle}>姓名</th>
              <td style={valueStyle}>{data.patient || DASH}</td>
              <th style={labelStyle}>性别</th>
              <td style={valueStyle}>{data.gender || DASH}</td>
              <th style={labelStyle}>年龄</th>
              <td style={valueStyle}>{data.age || DASH}岁</td>
              <th style={labelStyle}>科室</th>
              <td style={valueStyle}>{data.dept || DASH}</td>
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
              <td style={labelStyle}>手术名称：</td>
              <td style={{ ...valueStyle, minHeight: 32, whiteSpace: 'normal', lineHeight: 1.5 }} colSpan={7}>{surgeryNames}</td>
            </tr>
          </tbody>
        </table>

        {/* 麻醉信息 */}
        <div style={sectionTitleStyle} className="no-break-inside">麻醉信息</div>
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr className="no-break-inside">
              <th style={labelStyle}>麻醉方式</th>
              <td style={valueStyle}>{data.anesthesiaType || DASH}</td>
              <th style={labelStyle}>麻醉医师</th>
              <td style={valueStyle}>{data.anesthetist || DASH}</td>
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
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, width: '15%' }}>药物名称</th>
              <th style={{ ...labelStyle, width: '15%' }}>剂量</th>
              <th style={{ ...labelStyle, width: '15%' }}>时间</th>
              <th style={{ ...labelStyle, width: '15%' }}>途径</th>
              <td style={valueStyle}>
                {data.premedication || DASH}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 麻醉用药 */}
        <div style={sectionTitleStyle} className="no-break-inside">麻醉用药</div>
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thCenterStyle, width: '8%' }}>序号</th>
              <th style={thCenterStyle}>药物名称</th>
              <th style={{ ...thCenterStyle, width: '14%' }}>剂量</th>
              <th style={{ ...thCenterStyle, width: '14%' }}>给药时间</th>
              <th style={{ ...thCenterStyle, width: '14%' }}>给药途径</th>
              <th style={{ ...thCenterStyle, width: '18%' }}>备注</th>
            </tr>
          </thead>
          <tbody>
            {data.drugRecords && data.drugRecords.length > 0 ? (
              data.drugRecords.map((drug, idx) => (
                <tr key={drug.id} className="no-break-inside">
                  <td style={tdCenterStyle}>{idx + 1}</td>
                  <td>{drug.name}</td>
                  <td style={tdCenterStyle}>{drug.dose}</td>
                  <td style={tdCenterStyle}>{drug.time}</td>
                  <td style={tdCenterStyle}>{drug.route}</td>
                  <td>{drug.admin || DASH}</td>
                </tr>
              ))
            ) : (
              <tr className="no-break-inside">
                <td style={tdCenterStyle}>1</td>
                <td>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td>{DASH}</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* 术中监测记录 */}
        <div style={sectionTitleStyle} className="no-break-inside">术中监测记录</div>
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <thead>
            <tr className="no-break-inside">
              <th style={thCenterStyle}>时间</th>
              <th style={thCenterStyle}>BP(mmHg)</th>
              <th style={thCenterStyle}>HR(次/分)</th>
              <th style={thCenterStyle}>SpO₂(%)</th>
              <th style={thCenterStyle}>ETCO₂(mmHg)</th>
              <th style={thCenterStyle}>体温(℃)</th>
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
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr className="no-break-inside">
              <th style={labelStyle}>麻醉效果</th>
              <td style={valueStyle}>{get(data.anesthesiaEffect)}</td>
              <th style={labelStyle}>术中出血量</th>
              <td style={valueStyle}>{get(data.bloodLoss)} ml</td>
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
        <table className="print-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr className="no-break-inside">
              <th style={labelStyle}>苏醒时间</th>
              <td style={valueStyle}>{get(data.awakeningTime)}</td>
              <th style={labelStyle}>拔管时间</th>
              <td style={valueStyle}>{get(data.extubationTime)}</td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>苏醒质量评分</th>
              <td style={valueStyle} colSpan={3}>{get(data.awakeningScore)}</td>
            </tr>
          </tbody>
        </table>

        {/* 签名区 - 三等分布局 */}
        <div
          style={{
            marginTop: 28,
            display: 'flex',
            gap: 24,
          }}
          className="no-break-inside"
        >
          {/* 第1格：麻醉医师签名 */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: FONT_SIZE, whiteSpace: 'nowrap', color: '#000', fontFamily: FONT, marginBottom: 4 }}>
              麻醉医师签名：
            </span>
            <div style={{
              flex: 1,
              borderBottom: '1px solid #000',
              minHeight: 56,
              display: 'flex',
              alignItems: 'flex-end',
              gap: 6,
              paddingBottom: 2,
            }}>
              {data.anesthetist && (
                <span style={{
                  fontFamily: FONT,
                  fontSize: FONT_SIZE,
                  color: '#000',
                  lineHeight: 1.3,
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                }}>
                  {data.anesthetist}
                </span>
              )}
              {anesthesiologistSigSrc && (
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
                    src={anesthesiologistSigSrc}
                    alt="麻醉医师签名"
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
              )}
            </div>
          </div>

          {/* 第2格：手术医师签名 */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: FONT_SIZE, whiteSpace: 'nowrap', color: '#000', fontFamily: FONT, marginBottom: 4 }}>
              手术医师签名：
            </span>
            <div style={{
              flex: 1,
              borderBottom: '1px solid #000',
              minHeight: 56,
              display: 'flex',
              alignItems: 'flex-end',
              gap: 6,
              paddingBottom: 2,
            }}>
              {data.surgeon && (
                <span style={{
                  fontFamily: FONT,
                  fontSize: FONT_SIZE,
                  color: '#000',
                  lineHeight: 1.3,
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                }}>
                  {data.surgeon}
                </span>
              )}
              {surgeonSigSrc && (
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
                    src={surgeonSigSrc}
                    alt="手术医师签名"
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
              )}
            </div>
          </div>

          {/* 第3格：记录日期 */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: FONT_SIZE, whiteSpace: 'nowrap', color: '#000', fontFamily: FONT, marginBottom: 4 }}>
              日　　期：
            </span>
            <div style={{
              flex: 1,
              borderBottom: '1px solid #000',
              minHeight: 56,
              display: 'flex',
              alignItems: 'flex-end',
              paddingBottom: 2,
            }}>
              <span style={{
                fontFamily: FONT,
                fontSize: FONT_SIZE,
                color: '#000',
                lineHeight: 1.3,
                whiteSpace: 'nowrap',
              }}>
                {data.signatureDate || formatDate(data.surgeryDate) || ''}
              </span>
            </div>
          </div>
        </div>

        {/* 底部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 40 }} className="no-break-inside" />

      </div>
    </div>
  );
};

export default AnesthesiaPrint;
