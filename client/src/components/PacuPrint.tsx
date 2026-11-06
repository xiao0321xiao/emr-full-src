import React from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';

import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
import { PrintSignatureColumn } from '@client/src/components/print/PrintSignatureColumn';

interface PacuPrintProps {
  data: {
    id: string;
    patient: string;
    gender: string;
    age: number | string;
    surgery: string;
    room?: string;
    inTime?: string;
    outTime?: string;
    stay?: string;
    score?: number | string;
    anesthetist?: string;
    status?: string;
    note?: string;
    dept?: string;
    bedNo?: string;
    patientNo?: string;
    anesthesiaType?: string;
    nurseName?: string;
    stewardAwake?: number | string;
    stewardAirway?: number | string;
    stewardMovement?: number | string;
    aldreteActivity?: number | string;
    aldreteRespiration?: number | string;
    aldreteCirculation?: number | string;
    aldreteConsciousness?: number | string;
    aldreteSpo2?: number | string;
    dischargeDestination?: string;
    dischargeConsciousness?: string;
    dischargeRespiration?: string;
    dischargeCirculation?: string;
    painScore?: string;
    medications?: Array<{
      name: string;
      dose: string;
      route: string;
      time: string;
      remark?: string;
    }>;
    vitalSigns?: Array<{
      timePoint: string;
      bp?: string;
      hr?: string;
      rr?: string;
      spo2?: string;
      temp?: string;
      consciousness?: string;
    }>;
  };
  className?: string;
}

const DASH = '—';

export const PacuPrint: React.FC<PacuPrintProps> = ({ data, className = '' }) => {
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

  const labelStyle: React.CSSProperties = {
    width: '10%',
    whiteSpace: 'nowrap',
    fontWeight: 'bold',
    textAlign: 'center',
  };

  const valueStyle: React.CSSProperties = {
    textAlign: 'left',
    whiteSpace: 'nowrap',
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontFamily: FONT,
    fontSize: 16,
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
    fontSize: 13,
    whiteSpace: 'nowrap',
  };

  const tdCenterStyle: React.CSSProperties = {
    textAlign: 'center',
    fontSize: 13,
    whiteSpace: 'nowrap',
  };

  const get = (v: string | number | undefined): string => {
    if (v === undefined || v === null || v === '') return DASH;
    return String(v);
  };

  const anesthetistSigSrc = data.anesthetist
    ? getSignatureByName(data.anesthetist, 'anesthesia')
    : '';
  const nurseSigSrc = data.nurseName
    ? getSignatureByName(data.nurseName, 'nurse')
    : '';

  // 默认5个时间点的生命体征
  const defaultVitalSigns: Array<{
    timePoint: string;
    bp?: string;
    hr?: string;
    rr?: string;
    spo2?: string;
    temp?: string;
    consciousness?: string;
  }> = [
    { timePoint: '入室时' },
    { timePoint: '15min' },
    { timePoint: '30min' },
    { timePoint: '45min' },
    { timePoint: '出室时' },
  ];
  const vitalSigns = data.vitalSigns?.length ? data.vitalSigns : defaultVitalSigns;

  // Steward 总分
  const stewardTotal =
    (Number(data.stewardAwake) || 0) +
    (Number(data.stewardAirway) || 0) +
    (Number(data.stewardMovement) || 0);
  const stewardHasData =
    data.stewardAwake !== undefined ||
    data.stewardAirway !== undefined ||
    data.stewardMovement !== undefined;

  // Aldrete 总分
  const aldreteTotal =
    (Number(data.aldreteActivity) || 0) +
    (Number(data.aldreteRespiration) || 0) +
    (Number(data.aldreteCirculation) || 0) +
    (Number(data.aldreteConsciousness) || 0) +
    (Number(data.aldreteSpo2) || 0);
  const aldreteHasData =
    data.aldreteActivity !== undefined ||
    data.aldreteRespiration !== undefined ||
    data.aldreteCirculation !== undefined ||
    data.aldreteConsciousness !== undefined ||
    data.aldreteSpo2 !== undefined;
  // 如果有总评分，优先用总评分
  const aldreteFinalScore = data.score !== undefined && data.score !== ''
    ? Number(data.score)
    : (aldreteHasData ? aldreteTotal : undefined);

  const medications = data.medications?.length ? data.medications : [];

  const signatureDate = (() => {
    const dateStr = data.outTime || data.inTime;
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr.split(' ')[0] || dateStr;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        <PrintDocumentHeader
          title="术后复苏记录单"
          cnFontSize={24}
          cnLetterSpacing="2px"
          enFontSize={13}
          enLetterSpacing="0.5px"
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
                科室：{data.dept || DASH}　　床号：{get(data.bedNo)}　　手术日期：{signatureDate}　　麻醉方式：{get(data.anesthesiaType)}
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
                Department: {data.dept || DASH}　　Bed No.: {get(data.bedNo)}　　Surgery Date: {signatureDate}　　Anesthesia: {get(data.anesthesiaType)}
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
              <td style={{ ...valueStyle, width: '8%' }}>{data.age || DASH}岁</td>
              <th style={{ ...labelStyle, width: '9%' }}>科室</th>
              <td style={{ ...valueStyle, width: '40%' }}>{get(data.dept)}</td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>床号</th>
              <td style={valueStyle}>{get(data.bedNo)}</td>
              <th style={labelStyle}>住院号</th>
              <td style={valueStyle}>{get(data.patientNo)}</td>
              <th style={labelStyle}>手术名称</th>
              <td style={valueStyle} colSpan={3}>{data.surgery || DASH}</td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>麻醉方式</th>
              <td style={valueStyle} colSpan={3}>{get(data.anesthesiaType)}</td>
              <th style={labelStyle}>复苏床位</th>
              <td style={valueStyle} colSpan={3}>{get(data.room)}</td>
            </tr>
          </tbody>
        </table>

        {/* 复苏信息 */}
        <div style={sectionTitleStyle} className="no-break-inside">复苏信息</div>
        <table className="print-table">
          <tbody>
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, width: '17%' }}>入PACU时间</th>
              <td style={{ ...valueStyle, width: '20%' }}>{get(data.inTime)}</td>
              <th style={{ ...labelStyle, width: '17%' }}>出PACU时间</th>
              <td style={{ ...valueStyle, width: '20%' }}>{get(data.outTime)}</td>
              <th style={{ ...labelStyle, width: '13%' }}>复苏时长</th>
              <td style={{ ...valueStyle, width: '13%' }}>{get(data.stay)}</td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>麻醉医师</th>
              <td style={valueStyle}>{get(data.anesthetist)}</td>
              <th style={labelStyle}>复苏护士</th>
              <td style={valueStyle} colSpan={3}>{get(data.nurseName)}</td>
            </tr>
          </tbody>
        </table>

        {/* 生命体征监测 */}
        <div style={sectionTitleStyle} className="no-break-inside">生命体征监测</div>
        <table className="print-table">
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thCenterStyle, width: '14%' }}>时间</th>
              <th style={{ ...thCenterStyle, width: '14%' }}>BP(mmHg)</th>
              <th style={{ ...thCenterStyle, width: '14%' }}>HR(次/分)</th>
              <th style={{ ...thCenterStyle, width: '14%' }}>RR(次/分)</th>
              <th style={{ ...thCenterStyle, width: '14%' }}>SpO₂(%)</th>
              <th style={{ ...thCenterStyle, width: '14%' }}>体温(℃)</th>
              <th style={{ ...thCenterStyle, width: '16%' }}>意识状态</th>
            </tr>
          </thead>
          <tbody>
            {vitalSigns.map((vs, idx) => (
              <tr key={idx} className="no-break-inside">
                <td style={tdCenterStyle}>{vs.timePoint || DASH}</td>
                <td style={tdCenterStyle}>{get(vs.bp)}</td>
                <td style={tdCenterStyle}>{get(vs.hr)}</td>
                <td style={tdCenterStyle}>{get(vs.rr)}</td>
                <td style={tdCenterStyle}>{get(vs.spo2)}</td>
                <td style={tdCenterStyle}>{get(vs.temp)}</td>
                <td style={tdCenterStyle}>{get(vs.consciousness)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 复苏评估 */}
        <div style={sectionTitleStyle} className="no-break-inside">复苏评估</div>

        {/* Steward 苏醒评分 */}
        <div
          style={{
            fontFamily: FONT,
            fontSize: 14,
            fontWeight: 'bold',
            color: '#000',
            marginTop: 8,
            marginBottom: 4,
          }}
          className="no-break-inside"
        >
          Steward 苏醒评分
        </div>
        <table className="print-table">
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thCenterStyle, width: '25%' }}>项目</th>
              <th style={{ ...thCenterStyle, width: '15%' }}>0分</th>
              <th style={{ ...thCenterStyle, width: '15%' }}>1分</th>
              <th style={{ ...thCenterStyle, width: '15%' }}>2分</th>
              <th style={{ ...thCenterStyle, width: '10%' }}>得分</th>
            </tr>
          </thead>
          <tbody>
            <tr className="no-break-inside">
              <td style={tdCenterStyle}>清醒度</td>
              <td style={tdCenterStyle}>无反应</td>
              <td style={tdCenterStyle}>呼唤有反应</td>
              <td style={tdCenterStyle}>完全清醒</td>
              <td style={tdCenterStyle}>
                {data.stewardAwake !== undefined && data.stewardAwake !== '' ? data.stewardAwake : DASH}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td style={tdCenterStyle}>呼吸道通畅度</td>
              <td style={tdCenterStyle}>需支持</td>
              <td style={tdCenterStyle}>部分通畅</td>
              <td style={tdCenterStyle}>通畅/咳嗽有力</td>
              <td style={tdCenterStyle}>
                {data.stewardAirway !== undefined && data.stewardAirway !== '' ? data.stewardAirway : DASH}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td style={tdCenterStyle}>肢体活动度</td>
              <td style={tdCenterStyle}>无活动</td>
              <td style={tdCenterStyle}>两个肢体活动</td>
              <td style={tdCenterStyle}>四肢活动</td>
              <td style={tdCenterStyle}>
                {data.stewardMovement !== undefined && data.stewardMovement !== '' ? data.stewardMovement : DASH}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td style={{ ...tdCenterStyle, fontWeight: 'bold' }} colSpan={4}>总分（满分6分，≥4分可出室）</td>
              <td style={{ ...tdCenterStyle, fontWeight: 'bold' }}>
                {stewardHasData ? stewardTotal : DASH}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Aldrete 评分 */}
        <div
          style={{
            fontFamily: FONT,
            fontSize: 14,
            fontWeight: 'bold',
            color: '#000',
            marginTop: 10,
            marginBottom: 4,
          }}
          className="no-break-inside"
        >
          Aldrete 评分
        </div>
        <table className="print-table">
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thCenterStyle, width: '20%' }}>项目</th>
              <th style={{ ...thCenterStyle, width: '20%' }}>0分</th>
              <th style={{ ...thCenterStyle, width: '20%' }}>1分</th>
              <th style={{ ...thCenterStyle, width: '20%' }}>2分</th>
              <th style={{ ...thCenterStyle, width: '10%' }}>得分</th>
            </tr>
          </thead>
          <tbody>
            <tr className="no-break-inside">
              <td style={tdCenterStyle}>活动力</td>
              <td style={tdCenterStyle}>不能活动</td>
              <td style={tdCenterStyle}>两肢能活动</td>
              <td style={tdCenterStyle}>四肢能活动</td>
              <td style={tdCenterStyle}>
                {data.aldreteActivity !== undefined && data.aldreteActivity !== '' ? data.aldreteActivity : DASH}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td style={tdCenterStyle}>呼吸</td>
              <td style={tdCenterStyle}>呼吸暂停</td>
              <td style={tdCenterStyle}>呼吸受限/浅</td>
              <td style={tdCenterStyle}>能深呼吸/有效咳嗽</td>
              <td style={tdCenterStyle}>
                {data.aldreteRespiration !== undefined && data.aldreteRespiration !== '' ? data.aldreteRespiration : DASH}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td style={tdCenterStyle}>循环</td>
              <td style={tdCenterStyle}>
                BP变化&gt;50%
              </td>
              <td style={tdCenterStyle}>
                BP变化20%~50%
              </td>
              <td style={tdCenterStyle}>
                BP变化&lt;20%
              </td>
              <td style={tdCenterStyle}>
                {data.aldreteCirculation !== undefined && data.aldreteCirculation !== '' ? data.aldreteCirculation : DASH}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td style={tdCenterStyle}>意识</td>
              <td style={tdCenterStyle}>无反应</td>
              <td style={tdCenterStyle}>嗜睡/可唤醒</td>
              <td style={tdCenterStyle}>完全清醒</td>
              <td style={tdCenterStyle}>
                {data.aldreteConsciousness !== undefined && data.aldreteConsciousness !== '' ? data.aldreteConsciousness : DASH}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td style={tdCenterStyle}>血氧</td>
              <td style={tdCenterStyle}>
                &lt;90%
              </td>
              <td style={tdCenterStyle}>
                90%~94%
              </td>
              <td style={tdCenterStyle}>
                ≥95%
              </td>
              <td style={tdCenterStyle}>
                {data.aldreteSpo2 !== undefined && data.aldreteSpo2 !== '' ? data.aldreteSpo2 : DASH}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td style={{ ...tdCenterStyle, fontWeight: 'bold' }} colSpan={4}>总分（满分10分，≥9分可出室）</td>
              <td style={{ ...tdCenterStyle, fontWeight: 'bold' }}>
                {aldreteFinalScore !== undefined ? aldreteFinalScore : DASH}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 术后用药/治疗 */}
        <div style={sectionTitleStyle} className="no-break-inside">术后用药 / 治疗</div>
        <table className="print-table">
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thCenterStyle, width: '6%' }}>序号</th>
              <th style={{ ...thCenterStyle, width: '30%' }}>药物名称</th>
              <th style={{ ...thCenterStyle, width: '12%' }}>剂量</th>
              <th style={{ ...thCenterStyle, width: '10%' }}>途径</th>
              <th style={{ ...thCenterStyle, width: '18%' }}>时间</th>
              <th style={{ ...thCenterStyle, width: '24%' }}>备注</th>
            </tr>
          </thead>
          <tbody>
            {medications.length > 0 ? (
              medications.map((med, idx) => (
                <tr key={idx} className="no-break-inside">
                  <td style={tdCenterStyle}>{idx + 1}</td>
                  <td style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{get(med.name)}</td>
                  <td style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{get(med.dose)}</td>
                  <td style={tdCenterStyle}>{get(med.route)}</td>
                  <td style={tdCenterStyle}>{get(med.time)}</td>
                  <td style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{get(med.remark)}</td>
                </tr>
              ))
            ) : (
              <tr className="no-break-inside">
                <td style={tdCenterStyle}>1</td>
                <td style={{ whiteSpace: 'nowrap' }}>{DASH}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{DASH}</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* 出室情况 */}
        <div style={sectionTitleStyle} className="no-break-inside">出室情况</div>
        <table className="print-table">
          <tbody>
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, width: '15%' }}>出室去向</th>
              <td style={{ ...valueStyle, width: '35%', whiteSpace: 'normal' }} colSpan={3}>
                {get(data.dischargeDestination)}
              </td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>意识</th>
              <td style={valueStyle}>{get(data.dischargeConsciousness)}</td>
              <th style={labelStyle}>呼吸</th>
              <td style={valueStyle}>{get(data.dischargeRespiration)}</td>
            </tr>
            <tr className="no-break-inside">
              <th style={labelStyle}>循环</th>
              <td style={valueStyle}>{get(data.dischargeCirculation)}</td>
              <th style={labelStyle}>疼痛评估</th>
              <td style={valueStyle}>{get(data.painScore)}</td>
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
              sigSrc={anesthetistSigSrc}
              dateValue={signatureDate}
              dateLabel="日期"
              labelWidth="6em"
              fontFamily={FONT}
              dateFontFamily={FONT}
              fontSize={FONT_SIZE}
            />
          </div>
          <div style={{ flex: '1 1 50%', minWidth: 0 }}>
            <PrintSignatureColumn
              signLabel="复苏护士"
              name={data.nurseName || ''}
              sigSrc={nurseSigSrc}
              dateValue={signatureDate}
              dateLabel="日期"
              labelWidth="6em"
              fontFamily={FONT}
              dateFontFamily={FONT}
              fontSize={FONT_SIZE}
            />
          </div>
        </div>

        {/* 出室时间 */}
        <div
          style={{
            marginTop: 16,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
          className="no-break-inside"
        >
          <div className="print-label-row" style={{ alignItems: 'flex-end', fontFamily: FONT, fontSize: FONT_SIZE, color: '#000' }}>
            <span className="print-label" style={{ color: '#000', textAlign: 'left' }}>出室时间：</span>
            <span
              className="print-value"
              style={{
                minWidth: 180,
                textAlign: 'center',
                paddingBottom: 2,
                borderBottomColor: '#000',
              }}
            >
              {get(data.outTime)}
            </span>
          </div>
        </div>

        {/* 底部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 30 }} className="no-break-inside" />

      </div>
    </div>
  );
};

export default PacuPrint;
