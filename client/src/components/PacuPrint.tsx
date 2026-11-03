import React from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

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
    fontSize: FONT_SIZE,
  };

  const labelStyle: React.CSSProperties = {
    ...cellStyle,
    width: '14%',
    textAlign: 'center',
    fontWeight: 'normal',
    background: 'transparent',
    whiteSpace: 'nowrap',
  };

  const valueStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'left',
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

  const thStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'center',
    fontWeight: 'bold',
    background: 'transparent',
    fontSize: 13,
  };

  const tdCenterStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'center',
    fontSize: 13,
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
          height: 50,
          minWidth: 140,
        }}
      >
        {sigSrc ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 4,
              transform: 'translateX(-50%)',
              width: '80%',
              height: 40,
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
                maxHeight: '36px',
                height: '36px',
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

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        {/* 医院名称 */}
        <div style={{ textAlign: 'center', marginBottom: 4 }} className="no-break-inside">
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
            marginBottom: 4,
          }}
          className="no-break-inside"
        >
          术 后 复 苏 记 录 单
        </div>

        {/* 英文副标题 */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: 'Georgia, serif',
            fontSize: 12,
            fontWeight: 'normal',
            color: '#333',
            letterSpacing: '0.15em',
            marginBottom: 6,
          }}
          className="no-break-inside"
        >
          POST ANESTHESIA CARE UNIT
        </div>

        {/* 顶部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 6, marginBottom: 14 }} className="no-break-inside" />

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
              <td style={valueStyle}>{get(data.dept)}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>床号</td>
              <td style={valueStyle}>{get(data.bedNo)}</td>
              <td style={labelStyle}>住院号</td>
              <td style={valueStyle}>{get(data.patientNo)}</td>
              <td style={labelStyle}>手术名称</td>
              <td style={valueStyle} colSpan={3}>{data.surgery || DASH}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>麻醉方式</td>
              <td style={valueStyle} colSpan={3}>{get(data.anesthesiaType)}</td>
              <td style={labelStyle}>复苏床位</td>
              <td style={valueStyle} colSpan={3}>{get(data.room)}</td>
            </tr>
          </tbody>
        </table>

        {/* 复苏信息 */}
        <div style={sectionTitleStyle} className="no-break-inside">复苏信息</div>
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td style={labelStyle}>入PACU时间</td>
              <td style={valueStyle}>{get(data.inTime)}</td>
              <td style={labelStyle}>出PACU时间</td>
              <td style={valueStyle}>{get(data.outTime)}</td>
              <td style={labelStyle}>复苏时长</td>
              <td style={valueStyle}>{get(data.stay)}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>麻醉医师</td>
              <td style={valueStyle}>{get(data.anesthetist)}</td>
              <td style={labelStyle}>复苏护士</td>
              <td style={valueStyle} colSpan={3}>{get(data.nurseName)}</td>
            </tr>
          </tbody>
        </table>

        {/* 生命体征监测 */}
        <div style={sectionTitleStyle} className="no-break-inside">生命体征监测</div>
        <table style={tableStyle}>
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thStyle, width: '14%' }}>时间</th>
              <th style={thStyle}>BP(mmHg)</th>
              <th style={thStyle}>HR(次/分)</th>
              <th style={thStyle}>RR(次/分)</th>
              <th style={thStyle}>SpO₂(%)</th>
              <th style={thStyle}>体温(℃)</th>
              <th style={thStyle}>意识状态</th>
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
        <table style={tableStyle}>
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thStyle, width: '25%' }}>项目</th>
              <th style={{ ...thStyle, width: '15%' }}>0分</th>
              <th style={{ ...thStyle, width: '15%' }}>1分</th>
              <th style={{ ...thStyle, width: '15%' }}>2分</th>
              <th style={{ ...thStyle, width: '10%' }}>得分</th>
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
        <table style={tableStyle}>
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thStyle, width: '20%' }}>项目</th>
              <th style={{ ...thStyle, width: '20%' }}>0分</th>
              <th style={{ ...thStyle, width: '20%' }}>1分</th>
              <th style={{ ...thStyle, width: '20%' }}>2分</th>
              <th style={{ ...thStyle, width: '10%' }}>得分</th>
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
        <table style={tableStyle}>
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thStyle, width: '8%' }}>序号</th>
              <th style={{ ...thStyle, width: '28%' }}>药物名称</th>
              <th style={{ ...thStyle, width: '14%' }}>剂量</th>
              <th style={{ ...thStyle, width: '12%' }}>途径</th>
              <th style={{ ...thStyle, width: '16%' }}>时间</th>
              <th style={thStyle}>备注</th>
            </tr>
          </thead>
          <tbody>
            {medications.length > 0 ? (
              medications.map((med, idx) => (
                <tr key={idx} className="no-break-inside">
                  <td style={tdCenterStyle}>{idx + 1}</td>
                  <td style={{ ...valueStyle, fontSize: 13 }}>{get(med.name)}</td>
                  <td style={{ ...valueStyle, fontSize: 13 }}>{get(med.dose)}</td>
                  <td style={tdCenterStyle}>{get(med.route)}</td>
                  <td style={tdCenterStyle}>{get(med.time)}</td>
                  <td style={{ ...valueStyle, fontSize: 13 }}>{get(med.remark)}</td>
                </tr>
              ))
            ) : (
              <tr className="no-break-inside">
                <td style={tdCenterStyle}>1</td>
                <td style={valueStyle}>{DASH}</td>
                <td style={valueStyle}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={tdCenterStyle}>{DASH}</td>
                <td style={valueStyle}>{DASH}</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* 出室情况 */}
        <div style={sectionTitleStyle} className="no-break-inside">出室情况</div>
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td style={labelStyle}>出室去向</td>
              <td style={valueStyle} colSpan={3}>
                {get(data.dischargeDestination)}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>意识</td>
              <td style={valueStyle}>{get(data.dischargeConsciousness)}</td>
              <td style={labelStyle}>呼吸</td>
              <td style={valueStyle}>{get(data.dischargeRespiration)}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>循环</td>
              <td style={valueStyle}>{get(data.dischargeCirculation)}</td>
              <td style={labelStyle}>疼痛评估</td>
              <td style={valueStyle}>{get(data.painScore)}</td>
            </tr>
          </tbody>
        </table>

        {/* 签名区 */}
        <div
          style={{
            marginTop: 28,
            display: 'flex',
            justifyContent: 'space-between',
            gap: 24,
          }}
          className="no-break-inside"
        >
          <SignLine
            label="麻醉医师签名"
            name={data.anesthetist}
            sigSrc={anesthetistSigSrc}
          />
          <SignLine
            label="复苏护士签名"
            name={data.nurseName}
            sigSrc={nurseSigSrc}
          />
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
          <div style={{ display: 'flex', alignItems: 'flex-end', fontFamily: FONT, fontSize: FONT_SIZE, color: '#000' }}>
            <span>出室时间：</span>
            <span
              style={{
                borderBottom: '1px solid #000',
                minWidth: 180,
                textAlign: 'center',
                paddingBottom: 2,
              }}
            >
              {get(data.outTime)}
            </span>
          </div>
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

export default PacuPrint;
