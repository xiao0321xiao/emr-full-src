import React, { useMemo } from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatSurgeriesList } from '@client/src/utils/surgery-code';

import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
import { lookupIcd11ByName, formatDiagnosisDualCode } from '@client/src/data/icd-search';
import { Image } from '@client/src/components/ui/image';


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
    birthDate?: string;
    phone?: string;
    dept: string;
    bedNo: string;
    patientNo: string;
    medicalRecordNo?: string;
    patientType?: string;
    allergies?: string;
    pastSurgeryHistory?: string;
    pastMedicalHistory?: string;
    comorbidities?: string;
    surgeries: string[];
    surgeryCode?: string;
    surgerySite?: string;
    surgeryPosition?: string;
    incisionType?: string;
    surgeryIndication?: string;
    surgeryPurpose?: string;
    anesthesiaRequirements?: string;
    intraoperativeRequirements?: string;
    postoperativeNotes?: string;
    level: string;
    date: string;
    doctor: string;
    firstAssistant?: string;
    secondAssistant?: string;
    anesthesiologist?: string;
    scrubNurse?: string;
    circulatingNurse?: string;
    operatingRoom?: string;
    estimatedDuration?: string;
    bloodPreparation?: string;
    bloodAmount?: string;
    skinTest?: string;
    implants?: string;
    preoperativeMeds?: string;
    needIcu?: string;
    urgency: string;
    anesthesiaType: string;
    diagnosis: DiagnosisItem[];
    preoperativePrep?: string;
    specialNotes?: string;
    directorOpinion?: string;
    anesthesiaOpinion?: string;
    createdAt?: string;
    directorSignName?: string;
    directorTitle?: string;
    anesthesiologistSignName?: string;
    anesDate?: string;
    applicantTitle?: string;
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
  const FONT = '"Songti SC", "SimSun", "宋体", "STSong", Georgia, serif';
  const DATE_FONT = '"KaiTi", "楷体", "STKaiti", "Songti SC", "SimSun", serif';
  const FONT_SIZE = 12.5;
  const LINE_HEIGHT = 1.6;

  const isInpatientByNo = (no: string): boolean => {
    if (!no) return true;
    const upper = no.toUpperCase().trim();
    if (upper.startsWith('MZ')) return false;
    if (upper.startsWith('ZY')) return true;
    return true;
  };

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

  const labelStyle: React.CSSProperties = {
    fontWeight: 700,
    textAlign: 'center',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
    backgroundColor: '#fff',
    padding: '6px 4px',
    fontSize: FONT_SIZE,
    fontFamily: FONT,
  };

  const valueStyle: React.CSSProperties = {
    textAlign: 'center',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'clip',
    padding: '6px 6px',
    fontSize: FONT_SIZE,
    fontFamily: FONT,
  };

  const longValueStyle: React.CSSProperties = {
    textAlign: 'left',
    verticalAlign: 'top',
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    overflowWrap: 'break-word',
    lineHeight: 1.6,
    padding: '8px 10px',
    minHeight: '60px',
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

  const isInpatient = isInpatientByNo(data.patientNo || '');
  const noLabel = isInpatient ? '住院号' : '门诊号';
  const bedDisplay = isInpatient ? (data.bedNo || '') : '×';
  const inpatientNoDisplay = isInpatient ? (data.patientNo || '') : '';
  const outpatientNoDisplay = isInpatient ? '' : (data.patientNo || '');

  const formatRequestNo = (id: string): string => {
    if (!id || id === '预览') return '';
    const raw = id.replace(/^SR/, '');
    const date = data.date || new Date().toISOString().slice(0, 10);
    const year = date.slice(0, 4);
    return `SQ-${year}-${raw.slice(-6).padStart(6, '0')}`;
  };

  const SignatureColumn: React.FC<{
    signLabel: string;
    name?: string;
    sigSrc?: string;
    dateValue?: string;
    titleLabel?: string;
    titleValue?: string;
  }> = ({ signLabel, name, sigSrc, dateValue, titleLabel, titleValue }) => {
    const labelWidth = '5em';
    return (
      <div
        className="print-label-row no-break-inside"
        style={{ flex: '1 1 0', minWidth: 0 }}
      >
        {/* 上行：签名标签 + 签名区（签名图在横线上方居中 + 姓名在横线下方居中） */}
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            whiteSpace: 'nowrap',
          }}
        >
          <span
            style={{
              flexShrink: 0,
              width: labelWidth,
              minWidth: labelWidth,
              fontFamily: FONT,
              fontSize: FONT_SIZE,
              color: '#000',
              fontWeight: 500,
              textAlign: 'justify',
              textAlignLast: 'justify',
              textJustify: 'inter-character',
              paddingRight: '4px',
              whiteSpace: 'nowrap',
              lineHeight: '40px',
            }}
          >
            {signLabel}：
          </span>
          <div
            style={{
              flex: '1 1 auto',
              minWidth: 0,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'stretch',
            }}
          >
            {/* 签名图：在横线上方居中，底部距横线 2px */}
            <div
              style={{
                height: 34,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                paddingBottom: 2,
              }}
            >
              {sigSrc ? (
                <Image
                  src={sigSrc}
                  alt={`${name || ''}签名`}
                  style={{
                    maxHeight: 32,
                    height: 32,
                    width: 'auto',
                    objectFit: 'contain',
                    backgroundColor: 'transparent',
                    display: 'block',
                  }}
                  onError={(e) => {
                    const img = e.currentTarget;
                    img.style.display = 'none';
                  }}
                />
              ) : null}
            </div>
            {/* 横线 + 姓名（姓名在横线下方居中） */}
            <div
              style={{
                borderBottom: '1px solid #000',
                paddingBottom: 2,
                textAlign: 'center',
                minHeight: 22,
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'center',
                paddingTop: 2,
              }}
            >
              <span
                style={{
                  fontFamily: FONT,
                  fontSize: FONT_SIZE,
                  color: '#000',
                  whiteSpace: 'nowrap',
                  lineHeight: 1.4,
                }}
              >
                {name || ''}
              </span>
            </div>
          </div>
        </div>
        {/* 下行：日期标签 + 日期值（同一根横线上方） */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            marginTop: '6px',
            whiteSpace: 'nowrap',
          }}
        >
          <span
            style={{
              flexShrink: 0,
              width: labelWidth,
              minWidth: labelWidth,
              fontFamily: FONT,
              fontSize: FONT_SIZE,
              color: '#000',
              fontWeight: 500,
              textAlign: 'justify',
              textAlignLast: 'justify',
              textJustify: 'inter-character',
              paddingRight: '4px',
              whiteSpace: 'nowrap',
              lineHeight: 1.5,
            }}
          >
            日　　期：
          </span>
          <div
            style={{
              flex: '1 1 auto',
              minWidth: 0,
              borderBottom: '1px solid #000',
              minHeight: 22,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              paddingBottom: 2,
            }}
          >
            <span
              style={{
                fontFamily: DATE_FONT,
                fontSize: FONT_SIZE,
                color: '#000',
                whiteSpace: 'nowrap',
                textAlign: 'center',
              }}
            >
              {dateValue || ''}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        <PrintDocumentHeader
          hospitalName="奶龙国第一人民医院"
          hospitalEnName="THE FIRST PEOPLE'S HOSPITAL OF NAILONG"
          title="手术申请单"
          cnFontSize={24}
          cnLetterSpacing="2px"
          enFontSize={12}
          enLetterSpacing="0.5px"
          titleFontSize={20}
          titleLetterSpacing="0.15em"
          showDivider={true}
          dividerWidth="2px"
          hospitalBlockWidth={420}
          subtitleContent={
            <div
              style={{
                fontFamily: FONT,
                fontSize: FONT_SIZE,
                color: '#000',
                marginBottom: 6,
              }}
              className="no-break-inside"
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 2,
                }}
              >
                <span>申请单编号：{formatRequestNo(data.id)}</span>
                <span>申请科室：{data.dept || ''}</span>
                <span style={{ fontFamily: DATE_FONT }}>申请日期：{formatDate(data.createdAt) || formatDate(data.date)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontFamily: "'Palatino', 'Book Antiqua', Georgia, serif",
                  fontStyle: 'italic',
                  fontSize: 10.5,
                  color: '#4a5568',
                  letterSpacing: '0.3px',
                }}
              >
                <span>Request No.: {formatRequestNo(data.id)}</span>
                <span>Department: {data.dept || ''}</span>
                <span>Date: {formatDate(data.createdAt) || formatDate(data.date)}</span>
              </div>
            </div>
          }
          className="no-break-inside"
        />

        {/* 信息表格 */}
        <table className="print-table" style={{ tableLayout: 'fixed', width: '100%' }}>
          <colgroup>
            <col style={{ width: '11%' }} />
            <col style={{ width: '15%' }} />
            <col style={{ width: '11%' }} />
            <col style={{ width: '13%' }} />
            <col style={{ width: '11%' }} />
            <col style={{ width: '12%' }} />
            <col style={{ width: '11%' }} />
            <col style={{ width: '16%' }} />
          </colgroup>
          <tbody>
            {/* 第1行：姓名 / 性别 / 年龄 / 出生日期 / 科室 / 联系电话 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>姓名</th>
              <td style={valueStyle}>{data.patient || ''}</td>
              <th style={labelStyle}>性别</th>
              <td style={valueStyle}>{data.gender || ''}</td>
              <th style={labelStyle}>年龄</th>
              <td style={valueStyle}>{data.age || ''}岁</td>
              <th style={{ ...labelStyle, width: '10%' }}>科室</th>
              <td style={{ ...valueStyle, fontSize: '9pt', whiteSpace: 'normal', wordBreak: 'break-all' }}>{data.dept || ''}</td>
            </tr>
            {/* 第2行：床号 / 住院号 / 门诊号 / 病历号 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>床号</th>
              <td style={valueStyle}>{bedDisplay}</td>
              <th style={labelStyle}>住院号</th>
              <td style={valueStyle}>{inpatientNoDisplay}</td>
              <th style={labelStyle}>门诊号</th>
              <td style={valueStyle}>{outpatientNoDisplay}</td>
              <th style={labelStyle}>病历号</th>
              <td style={valueStyle}>{data.medicalRecordNo || ''}</td>
            </tr>
            {/* 第3行：过敏史 / 既往史 / 既往手术史 / 合并症 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>过敏史</th>
              <td style={valueStyle}>{data.allergies || '无'}</td>
              <th style={labelStyle}>既往史</th>
              <td style={valueStyle}>{data.pastMedicalHistory || '无'}</td>
              <th style={labelStyle}>既往手术史</th>
              <td style={valueStyle}>{data.pastSurgeryHistory || '无'}</td>
              <th style={labelStyle}>合并症</th>
              <td style={valueStyle}>{data.comorbidities || '无'}</td>
            </tr>
            {/* 第4行：拟施手术 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>拟施手术</th>
              <td style={longValueStyle} colSpan={5}>
                {surgeryNames}
              </td>
              <th style={labelStyle}>手术编码</th>
              <td style={valueStyle}>{data.surgeryCode || ''}</td>
            </tr>
            {/* 第5行：手术部位 / 手术体位 / 切口类型 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>手术部位</th>
              <td style={valueStyle}>{data.surgerySite || ''}</td>
              <th style={labelStyle}>手术体位</th>
              <td style={valueStyle}>{data.surgeryPosition || ''}</td>
              <th style={labelStyle}>切口类型</th>
              <td style={valueStyle}>{data.incisionType || ''}</td>
              <th style={labelStyle}>是否ICU</th>
              <td style={valueStyle}>{data.needIcu || '否'}</td>
            </tr>
            {/* 第6行：手术科室 / 手术级别 / 急诊类型 / 麻醉方式 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>手术科室</th>
              <td style={valueStyle}>{data.dept || ''}</td>
              <th style={labelStyle}>手术级别</th>
              <td style={valueStyle}>{data.level || ''}</td>
              <th style={labelStyle}>急诊类型</th>
              <td style={valueStyle}>{data.urgency || '择期'}</td>
              <th style={labelStyle}>麻醉方式</th>
              <td style={valueStyle}>{data.anesthesiaType || ''}</td>
            </tr>
            {/* 第7行：手术医师 / 第一助手 / 第二助手 / 麻醉医师 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>手术医师</th>
              <td style={valueStyle}>{data.doctor || ''}</td>
              <th style={labelStyle}>第一助手</th>
              <td style={valueStyle}>{data.firstAssistant || ''}</td>
              <th style={labelStyle}>第二助手</th>
              <td style={valueStyle}>{data.secondAssistant || ''}</td>
              <th style={labelStyle}>麻醉医师</th>
              <td style={valueStyle}>{data.anesthesiologist || ''}</td>
            </tr>
            {/* 第8行：洗手护士 / 巡回护士 / 手术间 / 手术日期 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>洗手护士</th>
              <td style={valueStyle}>{data.scrubNurse || ''}</td>
              <th style={labelStyle}>巡回护士</th>
              <td style={valueStyle}>{data.circulatingNurse || ''}</td>
              <th style={labelStyle}>手术间</th>
              <td style={valueStyle}>{data.operatingRoom || ''}</td>
              <th style={{ ...labelStyle, width: '12%' }}>手术日期</th>
              <td style={{ ...valueStyle, fontFamily: DATE_FONT, whiteSpace: 'normal', wordBreak: 'break-word', fontSize: '9pt' }}>{data.date || ''}</td>
            </tr>
            {/* 第9行：预计时长 / 备血 / 备血量 / 皮试 */}
            <tr className="no-break-inside">
              <th style={labelStyle}>预计时长</th>
              <td style={valueStyle}>{data.estimatedDuration || ''}</td>
              <th style={labelStyle}>是否备血</th>
              <td style={valueStyle}>{data.bloodPreparation || '否'}</td>
              <th style={labelStyle}>备血量</th>
              <td style={valueStyle}>{data.bloodAmount || ''}</td>
              <th style={labelStyle}>是否皮试</th>
              <td style={valueStyle}>{data.skinTest || '否'}</td>
            </tr>
            {/* 第10行：植入物/器材 / 术前用药 */}
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>植入物/器材</th>
              <td style={longValueStyle} colSpan={3}>{data.implants || '无'}</td>
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>术前用药</th>
              <td style={longValueStyle} colSpan={3}>{data.preoperativeMeds || '无'}</td>
            </tr>
            {/* 第11行：手术指征 */}
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>手术指征</th>
              <td style={longValueStyle} colSpan={7}>
                {data.surgeryIndication || '\u00A0'}
              </td>
            </tr>
            {/* 第12行：手术目的 */}
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>手术目的</th>
              <td style={longValueStyle} colSpan={7}>
                {data.surgeryPurpose || '\u00A0'}
              </td>
            </tr>
            {/* 第13行：术前诊断 */}
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>术前诊断</th>
              <td style={longValueStyle} colSpan={7}>
                {diagnosisNames || '\u00A0'}
              </td>
            </tr>
            {/* 第14行：术前准备 */}
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>术前准备</th>
              <td style={longValueStyle} colSpan={7}>
                {data.preoperativePrep || '\u00A0'}
              </td>
            </tr>
            {/* 第15行：麻醉要求 */}
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>麻醉要求</th>
              <td style={longValueStyle} colSpan={7}>
                {data.anesthesiaRequirements || '\u00A0'}
              </td>
            </tr>
            {/* 第16行：术中特殊要求 */}
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>术中特殊要求</th>
              <td style={longValueStyle} colSpan={7}>
                {data.intraoperativeRequirements || '\u00A0'}
              </td>
            </tr>
            {/* 第17行：术后注意事项 */}
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>术后注意事项</th>
              <td style={longValueStyle} colSpan={7}>
                {data.postoperativeNotes || '\u00A0'}
              </td>
            </tr>
            {/* 第18行：特殊注意 */}
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>特殊注意</th>
              <td style={{ ...longValueStyle, minHeight: '48px' }} colSpan={7}>
                {data.specialNotes || '\u00A0'}
              </td>
            </tr>
            {/* 第19行：科主任意见 */}
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>科主任意见</th>
              <td style={{ ...longValueStyle, fontFamily: DATE_FONT }} colSpan={7}>
                {data.directorOpinion || '\u00A0'}
              </td>
            </tr>
            {/* 第20行：麻醉科意见 */}
            <tr className="no-break-inside">
              <th style={{ ...labelStyle, verticalAlign: 'top' }}>麻醉科意见</th>
              <td style={{ ...longValueStyle, fontFamily: DATE_FONT }} colSpan={7}>
                {data.anesthesiaOpinion || '\u00A0'}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 审批签名区：申请医师 / 科主任 / 麻醉科 三栏等宽并列 */}
        <div
          style={{
            marginTop: 22,
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'nowrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 20,
          }}
          className="no-break-inside"
        >
          <div style={{ flex: '1 1 33%', minWidth: 0 }}>
            <SignatureColumn
              signLabel="申请医师"
              name={data.doctor}
              sigSrc={doctorSigSrc}
              dateValue={formatDate(data.createdAt) || formatDate(data.date)}
              titleLabel="职称"
              titleValue={data.applicantTitle || ''}
            />
          </div>
          <div style={{ flex: '1 1 33%', minWidth: 0 }}>
            <SignatureColumn
              signLabel="科主任审批"
              name={data.directorSignName}
              sigSrc={directorSigSrc}
              dateValue={formatDate(data.createdAt) || ''}
              titleLabel="职称"
              titleValue={data.directorTitle || ''}
            />
          </div>
          <div style={{ flex: '1 1 33%', minWidth: 0 }}>
            <SignatureColumn
              signLabel="麻醉科审批"
              name={data.anesthesiologistSignName}
              sigSrc={anesSigSrc}
              dateValue={data.anesDate || ''}
            />
          </div>
        </div>

        {/* 底部粗黑横线 */}
        <div style={{ borderBottom: '2px solid #000', marginTop: 24 }} className="no-break-inside" />

      </div>
    </div>
  );
};

export default SurgeryRequestPrint;
