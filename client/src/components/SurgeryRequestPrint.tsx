import React from 'react';

interface DiagnosisItem {
  key: string;
  name: string;
  code: string;
}

interface SurgeryRequestPrintProps {
  data: {
    id: string;
    patient: string;
    gender: string;
    age: number | string;
    dept: string;
    bedNo: string;
    patientNo: string;
    surgeries: string[];
    level: string;
    date: string;
    doctor: string;
    urgency: string;
    anesthesiaType: string;
    diagnosis: DiagnosisItem[];
    createdAt?: string;
  };
  embedded?: boolean;
  className?: string;
}

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const SurgeryRequestPrint: React.FC<SurgeryRequestPrintProps> = ({
  data,
  className = '',
  embedded = false,
}) => {
  const FONT = '"SimSun", "宋体", serif';
  const FONT_SIZE = 15;
  const LINE_HEIGHT = 1.6;

  const outerStyle: React.CSSProperties = embedded
    ? {
        width: '100%',
        minHeight: '100%',
        background: '#fff',
        color: '#000',
        boxSizing: 'border-box',
        position: 'relative',
        padding: '12px 16px',
      }
    : {
        width: '210mm',
        minHeight: '297mm',
        padding: '18mm 20mm',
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
    padding: '8px 10px',
    verticalAlign: 'middle',
  };

  const labelStyle: React.CSSProperties = {
    ...cellStyle,
    width: '18%',
    textAlign: 'left',
    fontWeight: 'normal',
    background: 'transparent',
    whiteSpace: 'nowrap',
  };

  const valueStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'left',
  };

  const diagnosisNames = data.diagnosis?.map((d) => d.name).join('、') || '';
  const surgeryNames = data.surgeries?.join('、') || '';

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        {/* 医院名称 */}
        <div style={{ textAlign: 'center', marginBottom: 4 }} className="no-break-inside">
          <div
            style={{
              fontFamily: FONT,
              fontSize: 32,
              fontWeight: 'bold',
              color: '#000',
              letterSpacing: '0.1em',
              lineHeight: 1.3,
              textAlign: 'center',
            }}
          >
            奶龙国第一人民医院
          </div>
          <div
            style={{
              fontFamily: 'Georgia, serif',
              fontSize: 13,
              fontWeight: 'normal',
              color: '#333',
              letterSpacing: '0.18em',
              lineHeight: 1.4,
              textAlign: 'center',
              marginTop: 4,
            }}
          >
            NAILONG FIRST PEOPLE'S HOSPITAL
          </div>
        </div>

        {/* 标题 */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: FONT,
            fontSize: 28,
            fontWeight: 'bold',
            color: '#000',
            letterSpacing: '0.5em',
            paddingLeft: '0.5em',
            lineHeight: 1.5,
            marginTop: 8,
            marginBottom: 4,
          }}
          className="no-break-inside"
        >
          手 术 申 请 表
        </div>

        {/* 顶部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 8, marginBottom: 16 }} className="no-break-inside" />

        {/* 信息表格 */}
        <table style={tableStyle}>
          <tbody>
            {/* 第1行：姓名 / 性别 / 年龄 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>姓名</td>
              <td style={valueStyle}>{data.patient || ''}</td>
              <td style={labelStyle}>性别</td>
              <td style={valueStyle}>{data.gender || ''}</td>
              <td style={labelStyle}>年龄</td>
              <td style={valueStyle}>{data.age || ''}岁</td>
            </tr>
            {/* 第2行：科室 / 床号 / 住院号 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>科室</td>
              <td style={valueStyle}>{data.dept || ''}</td>
              <td style={labelStyle}>床号</td>
              <td style={valueStyle}>{data.bedNo || ''}</td>
              <td style={labelStyle}>住院号</td>
              <td style={valueStyle}>{data.patientNo || ''}</td>
            </tr>
            {/* 第3行：拟手术名称（跨5列） */}
            <tr className="no-break-inside">
              <td style={labelStyle}>拟手术名称</td>
              <td style={{ ...valueStyle, width: '82%' }} colSpan={5}>
                {surgeryNames}
              </td>
            </tr>
            {/* 第4行：手术科室 / 手术级别 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>手术科室</td>
              <td style={valueStyle}>{data.dept || ''}</td>
              <td style={labelStyle}>手术级别</td>
              <td style={valueStyle} colSpan={3}>
                {data.level || ''}
              </td>
            </tr>
            {/* 第5行：麻醉方式 / 手术日期 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>麻醉方式</td>
              <td style={valueStyle}>{data.anesthesiaType || ''}</td>
              <td style={labelStyle}>手术日期</td>
              <td style={valueStyle} colSpan={3}>
                {data.date || ''}
              </td>
            </tr>
            {/* 第6行：急诊类型 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>急诊类型</td>
              <td style={valueStyle} colSpan={5}>
                {data.urgency || ''}
              </td>
            </tr>
            {/* 第7行：术前诊断（大单元格） */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 10 }}>术前诊断</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 80,
                  verticalAlign: 'top',
                  paddingTop: 10,
                }}
                colSpan={5}
              >
                {diagnosisNames || '\u00A0'}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 底部签名区域 */}
        <div
          style={{
            marginTop: 24,
            display: 'flex',
            justifyContent: 'space-between',
            gap: 24,
            fontFamily: FONT,
            fontSize: FONT_SIZE,
            color: '#000',
            lineHeight: LINE_HEIGHT,
          }}
          className="no-break-inside sign-block"
        >
          {/* 申请医师签名 */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end' }}>
            <span style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>申请医师：</span>
            <div
              style={{
                flex: 1,
                borderBottom: '1px solid #000',
                position: 'relative',
                height: 44,
                minWidth: 120,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: '50%',
                  bottom: 2,
                  transform: 'translateX(-50%)',
                  fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                  fontSize: 22,
                  color: '#000',
                  whiteSpace: 'nowrap',
                }}
              >
                {data.doctor || ''}
              </span>
            </div>
          </div>

          {/* 申请日期 */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end' }}>
            <span style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>申请日期：</span>
            <div
              style={{
                flex: 1,
                borderBottom: '1px solid #000',
                position: 'relative',
                height: 44,
                minWidth: 140,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: '50%',
                  bottom: 2,
                  transform: 'translateX(-50%)',
                  fontFamily: FONT,
                  fontSize: FONT_SIZE,
                  color: '#000',
                  whiteSpace: 'nowrap',
                }}
              >
                {formatDate(data.createdAt) || formatDate(data.date) || ''}
              </span>
            </div>
          </div>
        </div>

        {/* 审批签名区 */}
        <div
          style={{
            marginTop: 36,
            display: 'flex',
            justifyContent: 'space-between',
            gap: 24,
            fontFamily: FONT,
            fontSize: FONT_SIZE,
            color: '#000',
            lineHeight: LINE_HEIGHT,
          }}
          className="no-break-inside sign-block"
        >
          {/* 科主任审批 */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end' }}>
            <span style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>科主任审批：</span>
            <div
              style={{
                flex: 1,
                borderBottom: '1px solid #000',
                position: 'relative',
                height: 44,
                minWidth: 120,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: '50%',
                  bottom: 2,
                  transform: 'translateX(-50%)',
                  fontFamily: FONT,
                  fontSize: FONT_SIZE,
                  color: '#999',
                  whiteSpace: 'nowrap',
                }}
              >
                {'\u00A0'}
              </span>
            </div>
          </div>

          {/* 麻醉科审批 */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end' }}>
            <span style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>麻醉科审批：</span>
            <div
              style={{
                flex: 1,
                borderBottom: '1px solid #000',
                position: 'relative',
                height: 44,
                minWidth: 120,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: '50%',
                  bottom: 2,
                  transform: 'translateX(-50%)',
                  fontFamily: FONT,
                  fontSize: FONT_SIZE,
                  color: '#999',
                  whiteSpace: 'nowrap',
                }}
              >
                {'\u00A0'}
              </span>
            </div>
          </div>
        </div>

        {/* 底部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 20 }} className="no-break-inside" />
      </div>
    </div>
  );
};

export default SurgeryRequestPrint;
