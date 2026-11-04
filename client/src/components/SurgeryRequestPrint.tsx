import React, { useMemo } from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatSurgeriesList } from '@client/src/utils/surgery-code';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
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

  const SignLine: React.FC<{
    label: string;
    name?: string;
    sigSrc?: string;
    showNameText?: boolean;
  }> = ({ label, name, sigSrc, showNameText = false }) => (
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
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', minWidth: 420 }}>
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: 22,
                  fontWeight: 'bold',
                  color: '#000',
                  letterSpacing: '2px',
                  lineHeight: 1.3,
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  width: '100%',
                  display: 'block',
                }}
              >
                奶龙国第一人民医院中心院区
              </div>
              <div
                style={{
                  fontFamily: 'Palatino, "Palatino Linotype", Georgia, "Times New Roman", serif',
                  fontSize: 11,
                  fontWeight: 500,
                  color: '#333',
                  letterSpacing: '0.5px',
                  lineHeight: 1.3,
                  marginTop: 6,
                  fontStyle: 'italic',
                  textAlign: 'center',
                  width: '100%',
                  display: 'block',
                }}
              >
                THE FIRST PEOPLE'S HOSPITAL OF NAILONG
              </div>
            </div>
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

        {/* 申请单编号行 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: FONT,
            fontSize: FONT_SIZE,
            color: '#000',
            marginBottom: 8,
          }}
          className="no-break-inside"
        >
          <span>申请单编号：{formatRequestNo(data.id)}</span>
          <span>申请科室：{data.dept || ''}</span>
          <span style={{ fontFamily: DATE_FONT }}>申请日期：{formatDate(data.createdAt) || formatDate(data.date)}</span>
        </div>

        {/* 顶部粗黑横线 */}
        <div style={{ borderBottom: '2px solid #000', marginTop: 4, marginBottom: 12 }} className="no-break-inside" />

        {/* 信息表格 */}
        <table style={tableStyle}>
          <tbody>
            {/* 第1行：姓名 / 性别 / 年龄 / 出生日期 / 科室 / 联系电话 */}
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
            {/* 第2行：床号 / 住院号 / 门诊号 / 病历号 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>床号</td>
              <td style={valueStyle}>{bedDisplay}</td>
              <td style={labelStyle}>住院号</td>
              <td style={valueStyle}>{inpatientNoDisplay}</td>
              <td style={labelStyle}>门诊号</td>
              <td style={valueStyle}>{outpatientNoDisplay}</td>
              <td style={labelStyle}>病历号</td>
              <td style={valueStyle}>{data.medicalRecordNo || ''}</td>
            </tr>
            {/* 第3行：过敏史 / 既往史 / 既往手术史 / 合并症 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>过敏史</td>
              <td style={valueStyle}>{data.allergies || '无'}</td>
              <td style={labelStyle}>既往史</td>
              <td style={valueStyle}>{data.pastMedicalHistory || '无'}</td>
              <td style={labelStyle}>既往手术史</td>
              <td style={valueStyle}>{data.pastSurgeryHistory || '无'}</td>
              <td style={labelStyle}>合并症</td>
              <td style={valueStyle}>{data.comorbidities || '无'}</td>
            </tr>
            {/* 第4行：拟施手术 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>拟施手术</td>
              <td style={{ ...valueStyle, minHeight: 40 }} colSpan={5}>
                {surgeryNames}
              </td>
              <td style={labelStyle}>手术编码</td>
              <td style={valueStyle}>{data.surgeryCode || ''}</td>
            </tr>
            {/* 第5行：手术部位 / 手术体位 / 切口类型 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>手术部位</td>
              <td style={valueStyle}>{data.surgerySite || ''}</td>
              <td style={labelStyle}>手术体位</td>
              <td style={valueStyle}>{data.surgeryPosition || ''}</td>
              <td style={labelStyle}>切口类型</td>
              <td style={valueStyle}>{data.incisionType || ''}</td>
              <td style={labelStyle}>是否ICU</td>
              <td style={valueStyle}>{data.needIcu || '否'}</td>
            </tr>
            {/* 第6行：手术科室 / 手术级别 / 急诊类型 / 麻醉方式 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>手术科室</td>
              <td style={valueStyle}>{data.dept || ''}</td>
              <td style={labelStyle}>手术级别</td>
              <td style={valueStyle}>{data.level || ''}</td>
              <td style={labelStyle}>急诊类型</td>
              <td style={valueStyle}>{data.urgency || '择期'}</td>
              <td style={labelStyle}>麻醉方式</td>
              <td style={valueStyle}>{data.anesthesiaType || ''}</td>
            </tr>
            {/* 第7行：手术医师 / 第一助手 / 第二助手 / 麻醉医师 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>手术医师</td>
              <td style={valueStyle}>{data.doctor || ''}</td>
              <td style={labelStyle}>第一助手</td>
              <td style={valueStyle}>{data.firstAssistant || ''}</td>
              <td style={labelStyle}>第二助手</td>
              <td style={valueStyle}>{data.secondAssistant || ''}</td>
              <td style={labelStyle}>麻醉医师</td>
              <td style={valueStyle}>{data.anesthesiologist || ''}</td>
            </tr>
            {/* 第8行：洗手护士 / 巡回护士 / 手术间 / 手术日期 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>洗手护士</td>
              <td style={valueStyle}>{data.scrubNurse || ''}</td>
              <td style={labelStyle}>巡回护士</td>
              <td style={valueStyle}>{data.circulatingNurse || ''}</td>
              <td style={labelStyle}>手术间</td>
              <td style={valueStyle}>{data.operatingRoom || ''}</td>
              <td style={labelStyle}>手术日期</td>
              <td style={{ ...valueStyle, fontFamily: DATE_FONT }}>{data.date || ''}</td>
            </tr>
            {/* 第9行：预计时长 / 备血 / 备血量 / 皮试 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>预计时长</td>
              <td style={valueStyle}>{data.estimatedDuration || ''}</td>
              <td style={labelStyle}>是否备血</td>
              <td style={valueStyle}>{data.bloodPreparation || '否'}</td>
              <td style={labelStyle}>备血量</td>
              <td style={valueStyle}>{data.bloodAmount || ''}</td>
              <td style={labelStyle}>是否皮试</td>
              <td style={valueStyle}>{data.skinTest || '否'}</td>
            </tr>
            {/* 第10行：植入物/器材 / 术前用药 */}
            <tr className="no-break-inside">
              <td style={labelStyle}>植入物/器材</td>
              <td style={valueStyle} colSpan={3}>{data.implants || '无'}</td>
              <td style={labelStyle}>术前用药</td>
              <td style={valueStyle} colSpan={3}>{data.preoperativeMeds || '无'}</td>
            </tr>
            {/* 第11行：手术指征 */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 8 }}>手术指征</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 44,
                  verticalAlign: 'top',
                  paddingTop: 8,
                }}
                colSpan={7}
              >
                {data.surgeryIndication || '\u00A0'}
              </td>
            </tr>
            {/* 第12行：手术目的 */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 8 }}>手术目的</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 40,
                  verticalAlign: 'top',
                  paddingTop: 8,
                }}
                colSpan={7}
              >
                {data.surgeryPurpose || '\u00A0'}
              </td>
            </tr>
            {/* 第13行：术前诊断 */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 8 }}>术前诊断</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 50,
                  verticalAlign: 'top',
                  paddingTop: 8,
                }}
                colSpan={7}
              >
                {diagnosisNames || '\u00A0'}
              </td>
            </tr>
            {/* 第14行：术前准备 */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 8 }}>术前准备</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 46,
                  verticalAlign: 'top',
                  paddingTop: 8,
                }}
                colSpan={7}
              >
                {data.preoperativePrep || '\u00A0'}
              </td>
            </tr>
            {/* 第15行：麻醉要求 */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 8 }}>麻醉要求</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 40,
                  verticalAlign: 'top',
                  paddingTop: 8,
                }}
                colSpan={7}
              >
                {data.anesthesiaRequirements || '\u00A0'}
              </td>
            </tr>
            {/* 第16行：术中特殊要求 */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 8 }}>术中特殊要求</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 40,
                  verticalAlign: 'top',
                  paddingTop: 8,
                }}
                colSpan={7}
              >
                {data.intraoperativeRequirements || '\u00A0'}
              </td>
            </tr>
            {/* 第17行：术后注意事项 */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 8 }}>术后注意事项</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 44,
                  verticalAlign: 'top',
                  paddingTop: 8,
                }}
                colSpan={7}
              >
                {data.postoperativeNotes || '\u00A0'}
              </td>
            </tr>
            {/* 第18行：特殊注意 */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 8 }}>特殊注意</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 36,
                  verticalAlign: 'top',
                  paddingTop: 8,
                }}
                colSpan={7}
              >
                {data.specialNotes || '\u00A0'}
              </td>
            </tr>
            {/* 第19行：科主任意见 */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 8 }}>科主任意见</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 40,
                  verticalAlign: 'top',
                  paddingTop: 8,
                  fontFamily: DATE_FONT,
                }}
                colSpan={7}
              >
                {data.directorOpinion || '\u00A0'}
              </td>
            </tr>
            {/* 第20行：麻醉科意见 */}
            <tr className="no-break-inside">
              <td style={{ ...labelStyle, verticalAlign: 'top', paddingTop: 8 }}>麻醉科意见</td>
              <td
                style={{
                  ...valueStyle,
                  minHeight: 40,
                  verticalAlign: 'top',
                  paddingTop: 8,
                  fontFamily: DATE_FONT,
                }}
                colSpan={7}
              >
                {data.anesthesiaOpinion || '\u00A0'}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 审批签名区：申请医师 / 科主任 / 麻醉科 三栏并排 */}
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
          <div style={{ flex: 1, minWidth: 0 }}>
            <SignLine label="申请医师" name={data.doctor} sigSrc={doctorSigSrc} showNameText={false} />
            <div style={{ fontFamily: FONT, fontSize: 11.5, color: '#333', marginTop: 4, paddingLeft: 0 }}>
              职称：{data.applicantTitle || ''} &nbsp;&nbsp; <span style={{ fontFamily: DATE_FONT }}>日期：{formatDate(data.createdAt) || formatDate(data.date)}</span>
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <SignLine
              label="科主任审批"
              name={data.directorSignName}
              sigSrc={directorSigSrc}
              showNameText={false}
            />
            <div style={{ fontFamily: FONT, fontSize: 11.5, color: '#333', marginTop: 4 }}>
              职称：{data.directorTitle || ''} &nbsp;&nbsp; <span style={{ fontFamily: DATE_FONT }}>日期：{formatDate(data.createdAt) || ''}</span>
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <SignLine
              label="麻醉科审批"
              name={data.anesthesiologistSignName}
              sigSrc={anesSigSrc}
              showNameText={false}
            />
            <div style={{ fontFamily: FONT, fontSize: 11.5, color: '#333', marginTop: 4 }}>
              <span style={{ fontFamily: DATE_FONT }}>日期：{data.anesDate || ''}</span>
            </div>
          </div>
        </div>

        {/* 底部粗黑横线 */}
        <div style={{ borderBottom: '2px solid #000', marginTop: 24 }} className="no-break-inside" />

      </div>
    </div>
  );
};

export default SurgeryRequestPrint;
