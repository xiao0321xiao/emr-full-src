import React from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatSurgeriesList } from '@client/src/utils/surgery-code';
import { Image } from '@client/src/components/ui/image';
import { lookupIcd11ByName, formatDiagnosisDualCode } from '@client/src/data/icd-search';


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
    patientType?: string;
    surgeries: string[];
    level: string;
    date: string;
    doctor: string;
    urgency: string;
    anesthesiaType: string;
    diagnosis: DiagnosisItem[];
    createdAt?: string;
    directorSignName?: string;
    anesthesiologistSignName?: string;
  };
  embedded?: boolean;
  className?: string;
}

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

export const SurgeryRequestPrint: React.FC<SurgeryRequestPrintProps> = ({
  data,
  className = '',
  embedded = false,
}) => {
  const FONT = '"SimSun", "宋体", serif';
  const FONT_SIZE = 14;
  const LINE_HEIGHT = 1.5;

  const outerStyle: React.CSSProperties = embedded
    ? {
        width: '210mm',
        minHeight: '297mm',
        padding: '15mm 18mm',
        background: '#fff',
        color: '#000',
        margin: '0 auto',
        boxSizing: 'border-box',
        position: 'relative',
      }
    : {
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
  };

  const valueStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'left',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  };

  const diagnosisNames = data.diagnosis?.length
    ? formatDiagnosisWithCode(data.diagnosis)
    : '';
  const surgeryNames = data.surgeries?.length
    ? formatSurgeriesList(data.surgeries)
    : '';

  const directorSigSrc = data.directorSignName
    ? getSignatureByName(data.directorSignName, 'doctor')
    : '';
  const anesSigSrc = data.anesthesiologistSignName
    ? getSignatureByName(data.anesthesiologistSignName, 'doctor')
    : '';
  const doctorSigSrc = data.doctor
    ? getSignatureByName(data.doctor, 'doctor')
    : '';

  const isInpatient = !data.patientType || data.patientType === 'inpatient' || data.patientType === '住院';
  const noLabel = isInpatient ? '住院号' : '门诊号';
  const bedDisplay = isInpatient ? (data.bedNo || '') : '×';

  const SignLine: React.FC<{
    label: string;
    name?: string;
    sigSrc?: string;
    showNameText?: boolean;
  }> = ({ label, name, sigSrc, showNameText = true }) => (
    <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex', alignItems: 'flex-end' }} className="no-break-inside">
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
        ) : name && showNameText ? (
          <span
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 4,
              transform: 'translateX(-50%)',
              fontFamily: '"KaiTi", "楷体", serif',
              fontSize: 22,
              color: '#000',
              whiteSpace: 'nowrap',
            }}
          >
            {name}
          </span>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        {/* 医院名称 */}
        <div style={{ textAlign: 'center', marginBottom: 6 }} className="no-break-inside">
          <div
            style={{
              fontFamily: FONT,
              fontSize: 30,
              fontWeight: 'bold',
              color: '#000',
              letterSpacing: '0.12em',
              lineHeight: 1.3,
              textAlign: 'center',
            }}
          >
            奶龙国第一人民医院中心院区
          </div>
          <div
            style={{
              fontFamily: 'Georgia, serif',
              fontSize: 12,
              fontWeight: 'normal',
              color: '#333',
              letterSpacing: '0.2em',
              lineHeight: 1.4,
              textAlign: 'center',
              marginTop: 4,
            }}
          >
            NAILONG CENTRAL FIRST PEOPLE&apos;S HOSPITAL
          </div>
        </div>

        {/* 标题 */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: FONT,
            fontSize: 26,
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
          手 术 申 请 单
        </div>

        {/* 顶部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 6, marginBottom: 20 }} className="no-break-inside" />

        {/* 信息表格 */}
        <table style={tableStyle}>
          <tbody>
            {/* 第1行：姓名 / 性别 / 年龄 / 科室 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>姓名</td>
              <td style={valueStyle}>{data.patient || ''}</td>
              <td style={labelStyle}>性别</td>
              <td style={valueStyle}>{data.gender || ''}</td>
              <td style={labelStyle}>年龄</td>
              <td style={valueStyle}>{data.age || ''}岁</td>
              <td style={labelStyle}>科室</td>
              <td style={valueStyle}>{data.dept || ''}</td>
            </tr>
            {/* 第2行：床号 / 住院号或门诊号 / 手术日期 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>床号</td>
              <td style={valueStyle}>{bedDisplay}</td>
              <td style={labelStyle}>{noLabel}</td>
              <td style={valueStyle}>{data.patientNo || ''}</td>
              <td style={labelStyle}>手术日期</td>
              <td style={valueStyle} colSpan={3}>
                {data.date || ''}
              </td>
            </tr>
            {/* 第3行：拟手术名称 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>拟施手术</td>
              <td style={{ ...valueStyle, minHeight: 48 }} colSpan={7}>
                {surgeryNames}
              </td>
            </tr>
            {/* 第4行：手术科室 / 手术级别 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>手术科室</td>
              <td style={valueStyle}>{data.dept || ''}</td>
              <td style={labelStyle}>手术级别</td>
              <td style={valueStyle} colSpan={2}>
                {data.level || ''}
              </td>
              <td style={labelStyle}>急诊类型</td>
              <td style={valueStyle} colSpan={2}>
                {data.urgency || '择期'}
              </td>
            </tr>
            {/* 第5行：麻醉方式 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>麻醉方式</td>
              <td style={valueStyle} colSpan={7}>
                {data.anesthesiaType || ''}
              </td>
            </tr>
            {/* 第6行：术前诊断（大单元格） */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 12 }}>术前诊断</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 100,
                  verticalAlign: 'top',
                  paddingTop: 12,
                }}
                colSpan={7}
              >
                {diagnosisNames || '\u00A0'}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 申请医师签名 + 申请日期（并排） */}
        <div
          style={{
            marginTop: 28,
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'nowrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 40,
          }}
          className="no-break-inside"
        >
          <SignLine label="申请医师" name={data.doctor} sigSrc={doctorSigSrc} showNameText={false} />
          <SignLine label="申请日期" name={formatDate(data.createdAt) || formatDate(data.date)} />
        </div>

        {/* 审批签名区（科主任 + 麻醉科 并排） */}
        <div
          style={{
            marginTop: 24,
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'nowrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 40,
          }}
          className="no-break-inside"
        >
          <SignLine
            label="科主任审批"
            name={data.directorSignName}
            sigSrc={directorSigSrc}
            showNameText={false}
          />
          <SignLine
            label="麻醉科审批"
            name={data.anesthesiologistSignName}
            sigSrc={anesSigSrc}
            showNameText={false}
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

export default SurgeryRequestPrint;
