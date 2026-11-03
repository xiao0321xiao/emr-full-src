import React from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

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
    whiteSpace: 'nowrap',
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
    fontSize: 15,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 14,
    marginBottom: 6,
    paddingLeft: 8,
    borderLeft: '4px solid #000',
    lineHeight: 1.4,
  };

  const thStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'center',
    fontWeight: 'bold',
    background: 'transparent',
    fontSize: FONT_SIZE,
  };

  const tdCenterStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'center',
    fontSize: FONT_SIZE,
  };

  const surgeryNames = data.surgeries?.join('、') || DASH;

  const anesthesiologistSigSrc = data.anesthetist
    ? getSignatureByName(data.anesthetist, 'anesthesia')
    : '';

  const get = (v: string | number | undefined): string => {
    if (v === undefined || v === null || v === '') return DASH;
    return String(v);
  };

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

  // 默认5个时间点：诱导前、诱导后、切皮时、术中30min、术毕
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
                  fontSize: 24,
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
            fontSize: 22,
            fontWeight: 'bold',
            color: '#000',
            letterSpacing: '0.5em',
            paddingLeft: '0.5em',
            lineHeight: 1.5,
            marginTop: 10,
            marginBottom: 4,
          }}
          className="no-break-inside"
        >
          麻 醉 记 录 单
        </div>
        <div
          style={{
            textAlign: 'center',
            fontFamily: 'Georgia, serif',
            fontSize: 11,
            color: '#555',
            letterSpacing: '0.15em',
            marginBottom: 6,
          }}
          className="no-break-inside"
        >
          ANESTHESIA RECORD
        </div>

        {/* 顶部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 6, marginBottom: 12 }} className="no-break-inside" />

        {/* 患者信息表格 */}
        <table style={tableStyle}>
          <tbody>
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
            <tr className="no-break-inside">
              <td style={labelStyle}>床号</td>
              <td style={valueStyle}>{get(data.bedNo)}</td>
              <td style={labelStyle}>住院号</td>
              <td style={valueStyle}>{get(data.patientNo)}</td>
              <td style={labelStyle}>手术日期</td>
              <td style={valueStyle} colSpan={3}>{data.surgeryDate || DASH}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>手术名称</td>
              <td style={{ ...valueStyle, minHeight: 32 }} colSpan={7}>{surgeryNames}</td>
            </tr>
          </tbody>
        </table>

        {/* 麻醉信息 */}
        <div style={sectionTitleStyle} className="no-break-inside">麻醉信息</div>
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td style={labelStyle}>麻醉方式</td>
              <td style={valueStyle}>{data.anesthesiaType || DASH}</td>
              <td style={labelStyle}>麻醉医师</td>
              <td style={valueStyle}>{data.anesthetist || DASH}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>麻醉开始</td>
              <td style={valueStyle}>{get(data.anesthesiaStartTime)}</td>
              <td style={labelStyle}>麻醉结束</td>
              <td style={valueStyle}>{get(data.anesthesiaEndTime)}</td>
            </tr>
          </tbody>
        </table>

        {/* 术前用药 */}
        <div style={sectionTitleStyle} className="no-break-inside">术前用药</div>
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, width: '15%' }}>药物名称</td>
              <td style={{ ...labelStyle, width: '15%' }}>剂量</td>
              <td style={{ ...labelStyle, width: '15%' }}>时间</td>
              <td style={{ ...labelStyle, width: '15%' }}>途径</td>
              <td style={valueStyle}>
                {data.premedication || DASH}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 麻醉用药 */}
        <div style={sectionTitleStyle} className="no-break-inside">麻醉用药</div>
        <table style={tableStyle}>
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thStyle, width: '8%' }}>序号</th>
              <th style={thStyle}>药物名称</th>
              <th style={{ ...thStyle, width: '14%' }}>剂量</th>
              <th style={{ ...thStyle, width: '14%' }}>给药时间</th>
              <th style={{ ...thStyle, width: '14%' }}>给药途径</th>
              <th style={{ ...thStyle, width: '18%' }}>备注</th>
            </tr>
          </thead>
          <tbody>
            {data.drugRecords && data.drugRecords.length > 0 ? (
              data.drugRecords.map((drug, idx) => (
                <tr key={drug.id} className="no-break-inside">
                  <td style={tdCenterStyle}>{idx + 1}</td>
                  <td style={cellStyle}>{drug.name}</td>
                  <td style={tdCenterStyle}>{drug.dose}</td>
                  <td style={tdCenterStyle}>{drug.time}</td>
                  <td style={tdCenterStyle}>{drug.route}</td>
                  <td style={cellStyle}>{drug.admin || DASH}</td>
                </tr>
              ))
            ) : (
              <tr className="no-break-inside">
                <td style={tdCenterStyle}>1</td>
                <td style={cellStyle}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={cellStyle}>{DASH}</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* 术中监测记录 */}
        <div style={sectionTitleStyle} className="no-break-inside">术中监测记录</div>
        <table style={tableStyle}>
          <thead>
            <tr className="no-break-inside">
              <th style={thStyle}>时间</th>
              <th style={thStyle}>BP(mmHg)</th>
              <th style={thStyle}>HR(次/分)</th>
              <th style={thStyle}>SpO₂(%)</th>
              <th style={thStyle}>ETCO₂(mmHg)</th>
              <th style={thStyle}>体温(℃)</th>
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
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td style={labelStyle}>麻醉效果</td>
              <td style={valueStyle}>{get(data.anesthesiaEffect)}</td>
              <td style={labelStyle}>术中出血量</td>
              <td style={valueStyle}>{get(data.bloodLoss)} ml</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>输液量</td>
              <td style={valueStyle}>{get(data.infusionVolume)} ml</td>
              <td style={labelStyle}>输血量</td>
              <td style={valueStyle}>{get(data.transfusionVolume)} ml</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>尿量</td>
              <td style={valueStyle} colSpan={3}>{get(data.urineVolume)} ml</td>
            </tr>
          </tbody>
        </table>

        {/* 苏醒情况 */}
        <div style={sectionTitleStyle} className="no-break-inside">苏醒情况</div>
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td style={labelStyle}>苏醒时间</td>
              <td style={valueStyle}>{get(data.awakeningTime)}</td>
              <td style={labelStyle}>拔管时间</td>
              <td style={valueStyle}>{get(data.extubationTime)}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>苏醒质量评分</td>
              <td style={valueStyle} colSpan={3}>{get(data.awakeningScore)}</td>
            </tr>
          </tbody>
        </table>

        {/* 麻醉医师签名 + 日期 */}
        <div
          style={{
            marginTop: 28,
            display: 'flex',
            justifyContent: 'space-between',
            gap: 32,
          }}
          className="no-break-inside"
        >
          <SignLine
            label="麻醉医师签名"
            name={data.anesthetist}
            sigSrc={anesthesiologistSigSrc}
          />
          <SignLine
            label="日期"
            name={data.signatureDate || formatDate(data.surgeryDate) || ''}
          />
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

export default AnesthesiaPrint;
